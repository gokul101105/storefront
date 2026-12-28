const SCRIPT_SRC = 'https://verify.msg91.com/otp-provider.js'
const DEFAULT_WIDGET_ID = '366c41656557373530313337'
const INIT_TIMEOUT_MS = 10000
const CALL_TIMEOUT_MS = 20000
const CAPTCHA_READY_WAIT_MS = 4000
const DEFAULT_CUSTOM_SMS_RETRY_CHANNEL = '11'
export const MAX_APP_COOLDOWN_MS = 15000

const CUSTOMER_ERROR_MESSAGES = {
  OTP_PROVIDER_BLOCKED: 'OTP service is temporarily unavailable. Please try again later.',
  OTP_SERVICE_UNAVAILABLE: 'OTP service is temporarily unavailable. Please try again later.',
  OTP_SEND_FAILED: 'Unable to send OTP. Please try again.',
  OTP_CAPTCHA_REQUIRED: 'Please complete the security check and try again.',
  OTP_NETWORK: 'Connection problem. Please check your internet and retry.',
  OTP_TIMEOUT: 'Request timed out. Please try again.',
  OTP_INVALID: 'Incorrect OTP. Please try again.',
  OTP_EXPIRED: 'OTP expired. Please request a new code.',
  OTP_TOO_MANY_ATTEMPTS: 'Too many attempts. Please try again later.',
  OTP_REQUEST_IN_PROGRESS: 'Please wait for the current request to finish.',
  OTP_UNKNOWN: 'Something went wrong. Please try again shortly.',
}

const OPERATION_BY_METHOD = {
  initSendOTP: 'initialization',
  sendOtp: 'send',
  retryOtp: 'retry',
  verifyOtp: 'verify',
}

let initPromise = null
let inFlightCall = null
let hasManagedInit = false
let lastInitCaptchaEl = null
let lastProviderFailure = null
let lastTestEnv = null
let forceCaptchaReinit = false
const consumedCaptchaTokens = new Set()

function sanitizeDiagnosticText(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/(authkey|token|otp|code|password)\s*[:=]\s*\S+/gi, '$1=[REDACTED]')
    .replace(/\beyJ[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]+){0,2}/g, '[REDACTED]')
    .replace(/[A-Za-z0-9_.-]{20,}/g, '[REDACTED]')
    .replace(/(?:\+?\d[\d\s-]{6,}\d|\d{4,})/g, '[REDACTED]')
    .slice(0, 160)
}

function sanitizeReferenceId(value) {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  if (!text) return null
  if (/^eyJ/i.test(text) || /^[^\s.]+\.[^\s.]+\.[^\s.]+$/.test(text)) return '[REDACTED]'
  if (text.length > 48 || /^\+?\d[\d\s-]{5,}$/.test(text)) return '[REDACTED]'
  if (/(authkey|token|otp|password|secret)/i.test(text)) return '[REDACTED]'
  return text
}

function sanitizeOriginalCode(value) {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  if (!text) return null
  if (/^eyJ/i.test(text) || text.length > 40 || /^\+?\d[\d\s-]{6,}$/.test(text)) return '[REDACTED]'
  return text
}

function logWidgetEvent(level, event, details = {}) {
  const logger = level === 'error' ? console.error : level === 'warn' ? console.warn : console.info
  const payload = { event }
  if (details.operation || OPERATION_BY_METHOD[details.method]) {
    payload.operation = details.operation || OPERATION_BY_METHOD[details.method]
  }
  if (details.method) payload.method = details.method
  if (details.source) payload.source = details.source
  if (details.code) payload.code = details.code
  if (details.originalCode !== undefined && details.originalCode !== null) payload.originalCode = details.originalCode
  if (details.providerStatus !== undefined && details.providerStatus !== null) payload.providerStatus = details.providerStatus
  if (details.referenceId !== undefined && details.referenceId !== null) payload.referenceId = details.referenceId
  if (details.widgetIdPresent !== undefined) payload.widgetIdPresent = Boolean(details.widgetIdPresent)
  if (details.tokenAuthPresent !== undefined) payload.tokenAuthPresent = Boolean(details.tokenAuthPresent)
  if (details.captchaVerified !== undefined) payload.captchaVerified = details.captchaVerified
  if (details.online !== undefined) payload.online = details.online
  if (details.hint) payload.hint = sanitizeDiagnosticText(details.hint)
  logger('[MSG91 OTP]', payload)
}

function makeMappedError(code, extras = {}) {
  return Object.assign(new Error(CUSTOMER_ERROR_MESSAGES[code] || CUSTOMER_ERROR_MESSAGES.OTP_UNKNOWN), {
    code,
    ...extras,
  })
}

function extractRawError(err, providerErr = null) {
  const candidates = [providerErr, err].filter(Boolean)
  let rawCode = null
  let rawMessage = ''
  let providerStatus = null
  let numericHttpStatus = null
  let referenceId = null

  for (const item of candidates) {
    if (typeof item === 'string') {
      if (!rawMessage && item.trim()) rawMessage = item.trim()
      continue
    }
    if (Array.isArray(item)) {
      const firstStr = item.find((v) => typeof v === 'string' && v.trim())
      if (!rawMessage && firstStr) rawMessage = firstStr.trim()
      continue
    }
    if (typeof item !== 'object') continue

    if (rawCode === null) {
      const foundCode = [item.code, item.data?.code, item.apiResponse?.code, item.error?.code, item.statusCode]
        .find((v) => v !== undefined && v !== null && String(v).trim() !== '')
      if (foundCode !== undefined) rawCode = sanitizeOriginalCode(foundCode)
    }

    if (providerStatus === null) {
      const httpStatus = [item.status, item.statusCode, item.apiResponse?.status, item.error?.status]
        .find((v) => v !== undefined && v !== null && String(v).trim() !== '')
      if (typeof httpStatus === 'number' && httpStatus >= 100) numericHttpStatus = httpStatus
      const bodyStatus = [item.data?.status, item.type, item.data?.type, item.apiResponse?.type]
        .find((v) => v !== undefined && v !== null && String(v).trim() !== '')
      if (httpStatus !== undefined && bodyStatus !== undefined && String(httpStatus) !== String(bodyStatus)) {
        providerStatus = `${httpStatus} (${bodyStatus})`
      } else if (httpStatus !== undefined) {
        providerStatus = httpStatus
      } else if (bodyStatus !== undefined) {
        providerStatus = bodyStatus
      }
    }

    if (referenceId === null) {
      const foundRef = [
        item.reqId,
        item.requestId,
        item.request_id,
        item.referenceId,
        item.reference_id,
        item.data?.reqId,
        item.data?.requestId,
        item.data?.request_id,
        item.data?.referenceId,
        item.apiResponse?.reqId,
        item.apiResponse?.requestId,
        item.apiResponse?.referenceId,
        item.error?.reqId,
        item.error?.requestId,
      ].find((v) => v !== undefined && v !== null && String(v).trim() !== '')
      if (foundRef !== undefined) referenceId = sanitizeReferenceId(foundRef)
    }

    if (!rawMessage) {
      const foundMsg = [
        item.apiResponse?.message,
        item.data?.message,
        Array.isArray(item.data?.errors) ? item.data.errors[0] : undefined,
        item.error?.message,
        item.message,
        item.reason,
      ].find((v) => typeof v === 'string' && v.trim())
      if (foundMsg) rawMessage = foundMsg.trim()
    }
  }

  return {
    rawCode: rawCode || '',
    rawMessage,
    providerStatus,
    numericHttpStatus,
    referenceId,
  }
}

function classifyFailureSource(err, providerErr, raw, hint = '') {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'application'
  if (
    hint === 'missing_initSendOTP'
    || hint === 'missing_widget_methods'
    || hint === 'init_exception'
    || err?.code === 'OTP_CAPTCHA_REQUIRED'
  ) {
    return 'application'
  }
  const combined = `${raw.rawCode} ${raw.rawMessage} ${hint}`.trim()
  if (/channel not provided|not provided in (sendOtp|verifyOtp|retryOtp)|retry limit reached|request id is required|token is missing|widget id is missing|success callback function missing|did not expose methods/i.test(combined)) {
    return 'application'
  }
  if (
    providerErr
    || err?.apiResponse
    || err?.data
    || raw.providerStatus !== null
    || Boolean(raw.rawCode)
    || raw.referenceId !== null
    || err?.name === 'TimeoutError'
    || err?.name === 'AbortError'
    || /script_load_error|widget_ready_timeout|ip\s*blocked|captcha|failed to fetch|network/i.test(combined)
  ) {
    return 'provider'
  }
  return 'application'
}

export function mapMsg91WidgetError(err, methodName = 'unknown', providerErr = null) {
  if (err?.isValidation) return err
  if (err?.code && Object.hasOwn(CUSTOMER_ERROR_MESSAGES, err.code)) return err

  const { rawCode, rawMessage, numericHttpStatus } = extractRawError(err, providerErr)
  const combined = `${rawCode} ${rawMessage}`.trim()
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false
  const isOnline = typeof navigator !== 'undefined' && navigator.onLine === true

  if (
    err?.name === 'TimeoutError'
    || err?.name === 'AbortError'
    || numericHttpStatus === 504
    || /timeout|timed\s*out|etimedout/i.test(combined)
  ) {
    return makeMappedError('OTP_TIMEOUT')
  }

  if (
    isOffline
    || /network|failed to fetch|fetch failed|load failed|connection|offline|internet|econn|enotfound|err_internet|script.*load/i.test(combined)
  ) {
    // Only blame the customer's internet when offline (or navigator.onLine is unavailable/non-HTTP transport);
    // when an online browser fails reaching MSG91 (e.g. backup endpoint DNS/5xx), report service unavailable.
    if (isOnline) {
      return makeMappedError('OTP_SERVICE_UNAVAILABLE')
    }
    return makeMappedError('OTP_NETWORK')
  }

  if (numericHttpStatus !== null && numericHttpStatus >= 500) {
    return makeMappedError('OTP_SERVICE_UNAVAILABLE')
  }

  if (
    rawCode === '408'
    || /ip\s*blocked|ipblocked|temporary\s*block|ip_blocked|ip\s*is\s*(not\s*whitelisted|blocked|blacklisted)|throttle\s*limit/i.test(combined)
  ) {
    return makeMappedError('OTP_PROVIDER_BLOCKED', { isProviderBlock: true })
  }

  if (/captcha/i.test(combined)) {
    return makeMappedError('OTP_CAPTCHA_REQUIRED')
  }

  if (/expired|otp_expired|code\s*has\s*expired/i.test(combined) || (methodName === 'verifyOtp' && (rawCode === '708' || /error in fetching records/i.test(rawMessage)))) {
    return makeMappedError('OTP_EXPIRED')
  }

  if (
    /invalid\s*otp|incorrect\s*otp|wrong\s*otp|otp\s*(not|did\s*not|didn't|does\s*not)\s*match|invalid\s*code/i.test(combined)
    || (methodName === 'verifyOtp' && (rawCode === '703' || /^invalid$/i.test(rawMessage)))
  ) {
    return makeMappedError('OTP_INVALID')
  }

  if (rawCode === '704' || /too\s*many\s*attempt|max\s*(attempt|limit|retry)|attempts\s*exceeded|rate\s*limit|retry\s*limit/i.test(combined)) {
    return methodName === 'verifyOtp'
      ? makeMappedError('OTP_TOO_MANY_ATTEMPTS')
      : makeMappedError('OTP_PROVIDER_BLOCKED', { isProviderBlock: true })
  }

  if (methodName !== 'verifyOtp') {
    return makeMappedError('OTP_SEND_FAILED')
  }

  return makeMappedError('OTP_UNKNOWN')
}

function hasExposedMethods() {
  return (
    typeof window !== 'undefined' &&
    typeof window.sendOtp === 'function' &&
    typeof window.verifyOtp === 'function' &&
    typeof window.retryOtp === 'function'
  )
}

function waitForDomBody() {
  if (document.body) return Promise.resolve()
  return new Promise((resolve) => {
    document.addEventListener('DOMContentLoaded', resolve, { once: true })
  })
}

function getDomCaptchaState(captchaEl) {
  if (!captchaEl || typeof captchaEl.querySelector !== 'function') {
    return { hasWidgetDom: false, token: '' }
  }
  const iframe = captchaEl.querySelector('iframe[data-hcaptcha-response]')
  const field = captchaEl.querySelector('textarea[name="h-captcha-response"], [name="g-recaptcha-response"]')
  const rawToken = iframe?.getAttribute?.('data-hcaptcha-response') || field?.value || ''
  return {
    hasWidgetDom: Boolean(iframe || field),
    token: String(rawToken).trim(),
  }
}

export function subscribeCaptchaVerification(onVerified) {
  if (typeof document === 'undefined' || typeof onVerified !== 'function') {
    return () => {}
  }
  const container = document.getElementById('msg91-captcha-container')
  if (!container) return () => {}

  let prevVerified = typeof window !== 'undefined' && typeof window.isCaptchaVerified === 'function'
    ? Boolean(window.isCaptchaVerified())
    : false
  let prevToken = getDomCaptchaState(container).token

  const check = () => {
    const nowVerified = typeof window !== 'undefined' && typeof window.isCaptchaVerified === 'function'
      ? Boolean(window.isCaptchaVerified())
      : false
    const nowToken = getDomCaptchaState(container).token
    const becameVerified = !prevVerified && nowVerified
    const tokenChanged = Boolean(nowToken) && nowToken !== prevToken && !consumedCaptchaTokens.has(nowToken)
    prevVerified = nowVerified
    prevToken = nowToken
    if (becameVerified || tokenChanged) {
      onVerified()
    }
  }

  let pendingTimer = null
  const scheduleCheck = () => {
    if (pendingTimer) return
    pendingTimer = setTimeout(() => {
      pendingTimer = null
      check()
    }, 0)
  }

  let observer = null
  if (typeof MutationObserver === 'function') {
    observer = new MutationObserver(check)
    observer.observe(container, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['data-hcaptcha-response', 'value'],
    })
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('focus', check)
    window.addEventListener('message', scheduleCheck)
  }

  return () => {
    observer?.disconnect()
    if (pendingTimer) clearTimeout(pendingTimer)
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('focus', check)
      window.removeEventListener('message', scheduleCheck)
    }
  }
}

function needsCaptchaContainerReinit(currentCaptchaEl) {
  if (!hasManagedInit || typeof window === 'undefined' || typeof window.initSendOTP !== 'function') {
    return false
  }
  if (forceCaptchaReinit) return true
  if (!currentCaptchaEl) return false
  if (lastInitCaptchaEl && lastInitCaptchaEl.isConnected === false && currentCaptchaEl !== lastInitCaptchaEl) {
    return true
  }
  if (!lastInitCaptchaEl && typeof currentCaptchaEl.nodeType === 'number') {
    return true
  }
  return false
}

function waitForWidgetReady(isSettled, captchaEl) {
  const widgetData = typeof window.getWidgetData === 'function' ? window.getWidgetData() : null
  const needsDomCaptchaWait = Boolean(
    hasManagedInit
    && widgetData?.captchaValidations
    && captchaEl
    && typeof captchaEl.querySelector === 'function'
    && !captchaEl.hasChildNodes?.()
  )
  if ((typeof window.getWidgetData !== 'function' || widgetData) && !needsDomCaptchaWait) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const start = Date.now()
    let dataReadyAt = widgetData ? start : null
    const timer = setInterval(() => {
      if (isSettled()) {
        clearInterval(timer)
        resolve()
        return
      }
      const data = typeof window.getWidgetData === 'function' ? window.getWidgetData() : null
      if (data) {
        if (!dataReadyAt) dataReadyAt = Date.now()
        const waitForCaptchaDom = Boolean(
          hasManagedInit
          && data.captchaValidations
          && captchaEl
          && typeof captchaEl.querySelector === 'function'
        )
        if (!waitForCaptchaDom || captchaEl.hasChildNodes?.()) {
          clearInterval(timer)
          resolve()
          return
        }
        if (Date.now() - dataReadyAt >= CAPTCHA_READY_WAIT_MS) {
          clearInterval(timer)
          logWidgetEvent('warn', 'captcha_render_delayed', {
            method: 'initSendOTP',
            source: 'provider',
            hint: 'CAPTCHA container remained empty after widget metadata loaded',
          })
          resolve()
          return
        }
      }
      if (Date.now() - start >= INIT_TIMEOUT_MS) {
        clearInterval(timer)
        reject(makeMappedError('OTP_TIMEOUT'))
      }
    }, 100)
  })
}

export function initMsg91Widget(testEnv) {
  const currentCaptchaEl = typeof document !== 'undefined' ? document.getElementById('msg91-captcha-container') : null
  if (needsCaptchaContainerReinit(currentCaptchaEl)) {
    logWidgetEvent('info', forceCaptchaReinit ? 'reinit_stale_captcha' : 'reinit_captcha_container', {
      method: 'initSendOTP',
      source: 'application',
    })
    forceCaptchaReinit = false
    initPromise = null
  } else if (hasExposedMethods() && (typeof window.getWidgetData !== 'function' || window.getWidgetData())) {
    return Promise.resolve()
  }
  if (initPromise) return initPromise

  initPromise = (async () => {
    if (testEnv) lastTestEnv = testEnv
    const env = import.meta.env ?? testEnv ?? lastTestEnv ?? {}
    const widgetId = String(env.VITE_MSG91_WIDGET_ID || DEFAULT_WIDGET_ID).trim()
    const tokenAuth = String(env.VITE_MSG91_TOKEN_AUTH || '').trim()

    if (env.DEV) {
      logWidgetEvent('info', 'config_check', {
        widgetIdPresent: Boolean(widgetId),
        tokenAuthPresent: Boolean(tokenAuth),
      })
    }

    if (!widgetId || !tokenAuth) {
      logWidgetEvent('error', 'config_missing', {
        method: 'initSendOTP',
        source: 'application',
        code: 'WIDGET_NOT_CONFIGURED',
        originalCode: 'WIDGET_NOT_CONFIGURED',
        widgetIdPresent: Boolean(widgetId),
        tokenAuthPresent: Boolean(tokenAuth),
      })
      initPromise = null
      throw makeMappedError('OTP_SERVICE_UNAVAILABLE')
    }

    await waitForDomBody()

    await new Promise((resolve, reject) => {
      let settled = false
      const fail = (err, hint) => {
        if (settled) return
        settled = true
        const raw = extractRawError(err)
        const mapped = mapMsg91WidgetError(err, 'initSendOTP')
        logWidgetEvent('error', 'init_failed', {
          method: 'initSendOTP',
          source: classifyFailureSource(err, null, raw, hint),
          code: mapped.code,
          originalCode: raw.rawCode || (raw.rawMessage ? sanitizeDiagnosticText(raw.rawMessage) : null),
          providerStatus: raw.providerStatus,
          referenceId: raw.referenceId,
          online: typeof navigator !== 'undefined' ? navigator.onLine : undefined,
          hint: hint || raw.rawMessage || raw.rawCode,
        })
        initPromise = null
        reject(mapped)
      }

      const initialize = () => {
        if (typeof window.initSendOTP !== 'function') {
          fail(new Error('Provider script loaded without initSendOTP'), 'missing_initSendOTP')
          return
        }
        try {
          const captchaEl = document.getElementById('msg91-captcha-container')
          const instance = window.initSendOTP({
            widgetId,
            tokenAuth,
            exposeMethods: true,
            ...(captchaEl ? { captchaRenderId: 'msg91-captcha-container' } : {}),
            success: () => {},
            failure: (err) => {
              lastProviderFailure = { time: Date.now(), err }
              fail(err)
            },
          })
          if (!instance || !hasExposedMethods()) {
            fail(new Error('Widget initialization did not expose methods'), 'missing_widget_methods')
            return
          }
          hasManagedInit = true
          lastInitCaptchaEl = captchaEl || null
          waitForWidgetReady(() => settled, captchaEl)
            .then(() => {
              if (!settled) {
                settled = true
                resolve()
              }
            })
            .catch((err) => fail(err, 'widget_ready_timeout'))
        } catch (err) {
          fail(err, 'init_exception')
        }
      }

      if (typeof window.initSendOTP === 'function') {
        initialize()
        return
      }

      const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`)
      if (existing) {
        existing.remove?.()
      }

      const script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      script.onload = initialize
      script.onerror = () => {
        script.remove?.()
        fail(new Error('Network error loading OTP script'), 'script_load_error')
      }
      document.head.appendChild(script)
    })
  })()

  return initPromise
}

function invokeSdkMethod(methodName, invoke) {
  return new Promise((resolve, reject) => {
    let settled = false
    lastProviderFailure = null
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      const captchaOk = typeof window.isCaptchaVerified === 'function' ? window.isCaptchaVerified() : undefined
      logWidgetEvent('error', 'sdk_timeout', {
        method: methodName,
        source: 'provider',
        code: 'OTP_TIMEOUT',
        originalCode: 'TIMEOUT',
        captchaVerified: captchaOk,
        online: typeof navigator !== 'undefined' ? navigator.onLine : undefined,
      })
      reject(makeMappedError('OTP_TIMEOUT'))
    }, CALL_TIMEOUT_MS)

    const onSuccess = (data) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (data && typeof data === 'object' && data.type === 'error') {
        const raw = extractRawError(data)
        const mapped = mapMsg91WidgetError(data, methodName)
        logWidgetEvent('error', 'sdk_error_response', {
          method: methodName,
          source: classifyFailureSource(data, data, raw),
          code: mapped.code,
          originalCode: raw.rawCode || (raw.rawMessage ? sanitizeDiagnosticText(raw.rawMessage) : null),
          providerStatus: raw.providerStatus,
          referenceId: raw.referenceId,
          hint: raw.rawMessage || raw.rawCode,
        })
        reject(mapped)
        return
      }
      resolve(data)
    }

    const finalizeFailure = (err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const providerErr = lastProviderFailure?.err ?? null
      lastProviderFailure = null
      const raw = extractRawError(err, providerErr)
      const mapped = mapMsg91WidgetError(err, methodName, providerErr)
      logWidgetEvent('error', 'sdk_failure', {
        method: methodName,
        source: classifyFailureSource(err, providerErr, raw),
        code: mapped.code,
        originalCode: raw.rawCode || (raw.rawMessage ? sanitizeDiagnosticText(raw.rawMessage) : null),
        providerStatus: raw.providerStatus,
        referenceId: raw.referenceId,
        captchaVerified: typeof window.isCaptchaVerified === 'function' ? window.isCaptchaVerified() : undefined,
        online: typeof navigator !== 'undefined' ? navigator.onLine : undefined,
        hint: raw.rawMessage || raw.rawCode,
      })
      reject(mapped)
    }

    const onFailure = (err) => {
      if (settled) return
      if (Array.isArray(err) && hasManagedInit && typeof queueMicrotask === 'function') {
        queueMicrotask(() => finalizeFailure(err))
        return
      }
      finalizeFailure(err)
    }

    try {
      const maybePromise = invoke(onSuccess, onFailure)
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(onFailure)
      }
    } catch (err) {
      onFailure(err)
    }
  })
}

function runSingleFlight(methodName, dedupeKey, work) {
  if (inFlightCall) {
    if (inFlightCall.dedupeKey === dedupeKey) {
      return inFlightCall.promise
    }
    logWidgetEvent('warn', 'concurrent_call_blocked', {
      method: methodName,
      source: 'application',
      code: 'OTP_REQUEST_IN_PROGRESS',
    })
    return Promise.reject(makeMappedError('OTP_REQUEST_IN_PROGRESS'))
  }
  const promise = Promise.resolve()
    .then(work)
    .finally(() => {
      if (inFlightCall?.promise === promise) inFlightCall = null
    })
  inFlightCall = { methodName, dedupeKey, promise }
  return promise
}

export function resolveRetryChannel(widgetData = typeof window !== 'undefined' ? window.getWidgetData?.() : null) {
  if (String(widgetData?.widgetType?.value) !== '2') return null
  const processes = Array.isArray(widgetData?.processes) ? widgetData.processes : []
  const smsRetry = processes.find(
    (p) =>
      String(p?.processVia?.value) === '5'
      && String(p?.channel?.name || '').toUpperCase() === 'SMS'
      && p?.channel?.value != null
      && String(p.channel.value).trim() !== '',
  )
  if (smsRetry) return String(smsRetry.channel.value).trim()
  if (widgetData?.globalDefaultChannel != null && String(widgetData.globalDefaultChannel).trim() !== '') {
    return String(widgetData.globalDefaultChannel).trim()
  }
  return DEFAULT_CUSTOM_SMS_RETRY_CHANNEL
}

async function resetStaleWidgetCaptcha() {
  if (hasManagedInit && typeof window !== 'undefined' && typeof window.initSendOTP === 'function') {
    forceCaptchaReinit = true
    await initMsg91Widget().catch(() => {})
  }
}

export async function sendWidgetOtp(phone10) {
  const digits = String(phone10 ?? '').replace(/\D/g, '').slice(-10)
  if (!/^\d{10}$/.test(digits)) {
    throw Object.assign(new Error('Enter a valid 10-digit mobile number.'), { isValidation: true })
  }
  return runSingleFlight('sendOtp', `sendOtp:${digits}`, async () => {
    await initMsg91Widget()
    if (typeof window.sendOtp !== 'function') {
      logWidgetEvent('error', 'method_unavailable', { method: 'sendOtp', source: 'application', code: 'OTP_UNKNOWN' })
      throw makeMappedError('OTP_UNKNOWN')
    }
    const widgetData = typeof window.getWidgetData === 'function' ? window.getWidgetData() : null
    const captchaEl = typeof document !== 'undefined' ? document.getElementById('msg91-captcha-container') : null
    let domCaptchaToken = ''
    if (widgetData?.captchaValidations && captchaEl) {
      const sdkVerified = typeof window.isCaptchaVerified === 'function' ? window.isCaptchaVerified() : null
      const domCaptcha = getDomCaptchaState(captchaEl)
      domCaptchaToken = domCaptcha.token

      if (sdkVerified === false) {
        const mapped = makeMappedError('OTP_CAPTCHA_REQUIRED')
        logWidgetEvent('warn', 'captcha_not_verified', {
          method: 'sendOtp',
          source: 'application',
          code: mapped.code,
          originalCode: 'CAPTCHA_NOT_VERIFIED',
          captchaVerified: false,
          online: typeof navigator !== 'undefined' ? navigator.onLine : undefined,
          hint: typeof window.location?.hostname === 'string' && window.location.hostname === 'localhost'
            ? 'Visible CAPTCHA unverified on localhost (hCaptcha sitekey rejects localhost)'
            : 'Visible CAPTCHA verification pending before sendOtp',
        })
        throw mapped
      }

      const tokenExpiredInDom = domCaptcha.hasWidgetDom && !domCaptchaToken
      const tokenAlreadyConsumed = Boolean(domCaptchaToken) && consumedCaptchaTokens.has(domCaptchaToken)
      if (tokenExpiredInDom || tokenAlreadyConsumed) {
        await resetStaleWidgetCaptcha()
        const mapped = makeMappedError('OTP_CAPTCHA_REQUIRED')
        logWidgetEvent('warn', tokenAlreadyConsumed ? 'captcha_token_reused' : 'captcha_token_expired', {
          method: 'sendOtp',
          source: 'application',
          code: mapped.code,
          originalCode: tokenAlreadyConsumed ? 'CAPTCHA_TOKEN_REUSED' : 'CAPTCHA_TOKEN_EXPIRED',
          captchaVerified: false,
          hint: 'Reset stale CAPTCHA so a fresh token is required',
        })
        throw mapped
      }

      if (domCaptchaToken) {
        consumedCaptchaTokens.add(domCaptchaToken)
      }
    }

    try {
      return await invokeSdkMethod('sendOtp', (onSuccess, onFailure) => window.sendOtp(`91${digits}`, onSuccess, onFailure))
    } catch (err) {
      if (
        widgetData?.captchaValidations
        && captchaEl
        && typeof window.isCaptchaVerified === 'function'
        && window.isCaptchaVerified()
      ) {
        // Provider SDK normally resets hCaptcha in its own catch block; if a timeout
        // or edge path left it verified, reset cleanly so next attempt gets a fresh token.
        await resetStaleWidgetCaptcha()
      }
      throw err
    }
  })
}

export async function retryWidgetOtp() {
  return runSingleFlight('retryOtp', 'retryOtp', async () => {
    await initMsg91Widget()
    if (typeof window.retryOtp !== 'function') {
      logWidgetEvent('error', 'method_unavailable', { method: 'retryOtp', source: 'application', code: 'OTP_UNKNOWN' })
      throw makeMappedError('OTP_UNKNOWN')
    }
    const retryChannel = resolveRetryChannel()
    return invokeSdkMethod('retryOtp', (onSuccess, onFailure) => window.retryOtp(retryChannel, onSuccess, onFailure))
  })
}

export function getWidgetOtpLength() {
  const len = Number(typeof window !== 'undefined' ? window.getWidgetData?.()?.otpLength : 0)
  return Number.isInteger(len) && len >= 4 && len <= 8 ? len : 4
}

export async function verifyWidgetOtp(otp) {
  const code = String(otp ?? '').replace(/\D/g, '')
  if (!code) {
    throw Object.assign(new Error(`Enter the ${getWidgetOtpLength()}-digit code.`), { isValidation: true })
  }
  return runSingleFlight('verifyOtp', `verifyOtp:${code}`, async () => {
    await initMsg91Widget()
    if (typeof window.verifyOtp !== 'function') {
      logWidgetEvent('error', 'method_unavailable', { method: 'verifyOtp', source: 'application', code: 'OTP_UNKNOWN' })
      throw makeMappedError('OTP_UNKNOWN')
    }
    const data = await invokeSdkMethod('verifyOtp', (onSuccess, onFailure) => window.verifyOtp(code, onSuccess, onFailure))
    const accessToken = typeof data === 'string' ? data : data?.message
    if (!accessToken || typeof accessToken !== 'string') {
      logWidgetEvent('error', 'missing_access_token', { method: 'verifyOtp', source: 'provider', code: 'OTP_UNKNOWN' })
      throw makeMappedError('OTP_UNKNOWN')
    }
    return accessToken
  })
}
