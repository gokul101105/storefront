const SCRIPT_SRC = 'https://verify.msg91.com/otp-provider.js'
const DEFAULT_WIDGET_ID = '366c41656557373530313337'
const INIT_TIMEOUT_MS = 10000
const CALL_TIMEOUT_MS = 20000

let initPromise = null

function extractError(err, fallback) {
  if (err instanceof Error) return err
  if (typeof err === 'string' && err.trim()) return new Error(err)
  if (err && typeof err.message === 'string' && err.message.trim()) return new Error(err.message)
  return new Error(fallback)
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

function waitForWidgetReady(isSettled) {
  if (typeof window.getWidgetData !== 'function' || window.getWidgetData()) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const start = Date.now()
    const timer = setInterval(() => {
      if (isSettled()) {
        clearInterval(timer)
        resolve()
        return
      }
      if (window.getWidgetData()) {
        clearInterval(timer)
        resolve()
        return
      }
      if (Date.now() - start >= INIT_TIMEOUT_MS) {
        clearInterval(timer)
        reject(new Error('OTP service timed out during initialization. Please refresh and try again.'))
      }
    }, 100)
  })
}

export function initMsg91Widget() {
  if (hasExposedMethods() && (typeof window.getWidgetData !== 'function' || window.getWidgetData())) {
    return Promise.resolve()
  }
  if (initPromise) return initPromise

  initPromise = (async () => {
    const env = import.meta.env ?? {}
    const widgetId = String(env.VITE_MSG91_WIDGET_ID || DEFAULT_WIDGET_ID).trim()
    const tokenAuth = String(env.VITE_MSG91_TOKEN_AUTH || '').trim()

    if (env.DEV) {
      console.info('[MSG91 OTP] Config check:', {
        widgetIdPresent: Boolean(widgetId),
        tokenAuthPresent: Boolean(tokenAuth),
      })
    }

    if (!widgetId) {
      const err = new Error('MSG91 widget ID is missing.')
      console.error('[MSG91 OTP]', err.message)
      initPromise = null
      throw err
    }
    if (!tokenAuth) {
      const err = new Error('OTP service is not configured (missing VITE_MSG91_TOKEN_AUTH).')
      console.error('[MSG91 OTP] VITE_MSG91_TOKEN_AUTH is missing in storefront/.env — initSendOTP requires tokenAuth.')
      initPromise = null
      throw err
    }

    await waitForDomBody()

    await new Promise((resolve, reject) => {
      let settled = false
      const fail = (err, fallback) => {
        if (settled) return
        settled = true
        const normalized = extractError(err, fallback)
        console.error('[MSG91 OTP] Initialization failed:', normalized)
        initPromise = null
        reject(normalized)
      }

      const initialize = () => {
        if (typeof window.initSendOTP !== 'function') {
          fail(new Error('OTP provider script loaded, but window.initSendOTP is missing.'), 'OTP initialization failed.')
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
            failure: (err) => fail(err, 'OTP widget initialization failed.'),
          })
          if (!instance || !hasExposedMethods()) {
            fail(
              new Error('OTP widget did not expose window.sendOtp. Verify widgetId and VITE_MSG91_TOKEN_AUTH.'),
              'OTP initialization failed.'
            )
            return
          }
          waitForWidgetReady(() => settled)
            .then(() => {
              if (!settled) {
                settled = true
                resolve()
              }
            })
            .catch((err) => fail(err, 'OTP service timed out during initialization.'))
        } catch (err) {
          fail(err, 'OTP initialization threw an unexpected error.')
        }
      }

      if (typeof window.initSendOTP === 'function') {
        initialize()
        return
      }

      const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`)
      if (existing) {
        existing.addEventListener('load', initialize, { once: true })
        existing.addEventListener(
          'error',
          () => fail(new Error('Could not load OTP service. Check your connection and try again.')),
          { once: true }
        )
        return
      }

      const script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      script.onload = initialize
      script.onerror = () => fail(new Error('Could not load OTP service. Check your connection and try again.'))
      document.head.appendChild(script)
    })
  })()

  return initPromise
}

function invokeSdkMethod(methodName, invoke, fallbackError) {
  return new Promise((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      const captchaOk = typeof window.isCaptchaVerified === 'function' ? window.isCaptchaVerified() : undefined
      console.error(`[MSG91 OTP] ${methodName} timed out without SDK callback.`, { captchaVerified: captchaOk })
      reject(new Error('OTP request did not complete. Please disable any blockers and try again.'))
    }, CALL_TIMEOUT_MS)

    const onSuccess = (data) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(data)
    }

    const onFailure = (err) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      const normalized = extractError(err, fallbackError)
      console.error(`[MSG91 OTP] ${methodName} failed:`, normalized)
      reject(normalized)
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

export async function sendWidgetOtp(phone10) {
  const digits = String(phone10 ?? '').replace(/\D/g, '').slice(-10)
  if (!/^\d{10}$/.test(digits)) {
    throw new Error('Enter a valid 10-digit mobile number.')
  }
  await initMsg91Widget()
  if (typeof window.sendOtp !== 'function') {
    throw new Error('OTP service is not ready yet. Please try again.')
  }
  return invokeSdkMethod(
    'sendOtp',
    (onSuccess, onFailure) => window.sendOtp(`91${digits}`, onSuccess, onFailure),
    'Could not send OTP. Please try again.'
  )
}

export async function retryWidgetOtp() {
  await initMsg91Widget()
  if (typeof window.retryOtp !== 'function') {
    throw new Error('OTP service is not ready yet. Please try again.')
  }
  return invokeSdkMethod(
    'retryOtp',
    (onSuccess, onFailure) => window.retryOtp('11', onSuccess, onFailure),
    'Could not resend OTP. Please try again.'
  )
}

export function getWidgetOtpLength() {
  const len = Number(typeof window !== 'undefined' ? window.getWidgetData?.()?.otpLength : 0)
  return Number.isInteger(len) && len >= 4 && len <= 8 ? len : 4
}

export async function verifyWidgetOtp(otp) {
  const code = String(otp ?? '').replace(/\D/g, '')
  if (!code) {
    throw new Error(`Enter the ${getWidgetOtpLength()}-digit code.`)
  }
  await initMsg91Widget()
  if (typeof window.verifyOtp !== 'function') {
    throw new Error('OTP service is not ready yet. Please try again.')
  }
  const data = await invokeSdkMethod(
    'verifyOtp',
    (onSuccess, onFailure) => window.verifyOtp(code, onSuccess, onFailure),
    'Invalid or expired OTP. Please try again.'
  )
  const accessToken = typeof data === 'string' ? data : data?.message
  if (!accessToken || typeof accessToken !== 'string') {
    throw new Error('OTP verification did not return an access token.')
  }
  return accessToken
}
