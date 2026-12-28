import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

function setupDom({ captchaPresent = false } = {}) {
  const appended = []
  let removedCount = 0
  globalThis.document = {
    body: {},
    head: {
      appendChild(el) {
        appended.push(el)
        if (typeof el.onload === 'function') el.onload()
      },
    },
    getElementById: (id) => (captchaPresent && id === 'msg91-captcha-container' ? { id } : null),
    querySelector: () => null,
    createElement: () => ({
      remove() {
        removedCount += 1
      },
    }),
    addEventListener: () => {},
  }
  globalThis.window = {}
  return { appended, getRemovedCount: () => removedCount }
}

function captureConsole() {
  const logs = []
  const originals = {
    info: console.info,
    warn: console.warn,
    error: console.error,
  }
  const push = (level) => (...args) => logs.push({ level, text: JSON.stringify(args) })
  console.info = push('info')
  console.warn = push('warn')
  console.error = push('error')
  return {
    logs,
    restore() {
      console.info = originals.info
      console.warn = originals.warn
      console.error = originals.error
    },
  }
}

test('initMsg91Widget fails cleanly without exposing config variable names', async () => {
  setupDom()
  const { initMsg91Widget } = await import(`../src/services/msg91Widget.js?missing=${Date.now()}`)
  await assert.rejects(
    () => initMsg91Widget(),
    (err) => err.message === 'OTP service is temporarily unavailable. Please try again later.' && !/VITE_MSG91/.test(err.message),
  )
})

test('resolveRetryChannel resolves SMS channel for custom widget and null for default widget', async () => {
  setupDom()
  const { resolveRetryChannel } = await import(`../src/services/msg91Widget.js?ch=${Date.now()}`)
  assert.equal(resolveRetryChannel({ widgetType: { value: '1' } }), null)
  assert.equal(
    resolveRetryChannel({
      widgetType: { value: '2', name: 'Custom' },
      processes: [
        { processVia: { value: '5' }, channel: { value: '12', name: 'WHATSAPP' } },
        { processVia: { value: '5' }, channel: { value: '11', name: 'SMS' } },
      ],
    }),
    '11',
  )
})

test('mapMsg91WidgetError separates provider blocks, temporary failures, invalid/expired OTP, offline vs online errors', async () => {
  setupDom()
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const setNavigatorOnline = (online) => {
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: online }, configurable: true })
  }
  try {
    const { mapMsg91WidgetError } = await import(`../src/services/msg91Widget.js?map=${Date.now()}`)

    // Provider-side IP blocking sets isProviderBlock=true without misleading 15s countdown
    const ipBlock = mapMsg91WidgetError({ type: 'error', message: 'IPBlocked', code: '408' }, 'sendOtp')
    assert.equal(ipBlock.code, 'OTP_PROVIDER_BLOCKED')
    assert.equal(ipBlock.isProviderBlock, true)
    assert.equal(ipBlock.message, 'OTP service is temporarily unavailable. Please try again later.')

    const throttle = mapMsg91WidgetError('Temporary Block due to throttle limit', 'retryOtp')
    assert.equal(throttle.isProviderBlock, true)
    assert.equal(throttle.message, 'OTP service is temporarily unavailable. Please try again later.')

    // Offline -> internet connection message; Online transport failure -> service unavailable
    setNavigatorOnline(false)
    assert.equal(
      mapMsg91WidgetError(new TypeError('Failed to fetch'), 'verifyOtp').message,
      'Connection problem. Please check your internet and retry.',
    )

    setNavigatorOnline(true)
    assert.equal(
      mapMsg91WidgetError(new TypeError('Failed to fetch'), 'verifyOtp').message,
      'OTP service is temporarily unavailable. Please try again later.',
    )

    // Timeouts, invalid OTP, expired OTP, max verify attempts
    assert.equal(
      mapMsg91WidgetError(Object.assign(new Error('timed out'), { name: 'TimeoutError' }), 'verifyOtp').message,
      'Request timed out. Please try again.',
    )
    assert.equal(mapMsg91WidgetError({ message: 'Invalid OTP', code: 703 }, 'verifyOtp').message, 'Incorrect OTP. Please try again.')
    assert.equal(mapMsg91WidgetError({ message: 'OTP expired' }, 'verifyOtp').message, 'OTP expired. Please request a new code.')
    assert.equal(
      mapMsg91WidgetError({ message: 'error in fetching records', code: 708 }, 'verifyOtp').message,
      'OTP expired. Please request a new code.',
    )
    assert.equal(
      mapMsg91WidgetError({ code: 704, message: 'Too many attempts' }, 'verifyOtp').message,
      'Too many attempts. Please try again later.',
    )
  } finally {
    if (navDesc) Object.defineProperty(globalThis, 'navigator', navDesc)
    else delete globalThis.navigator
  }
})

test('sendWidgetOtp, retryWidgetOtp, verifyWidgetOtp handle retry channels, captcha re-mount, safe redacted logs, and manual retry', async () => {
  const captchaNode1 = { id: 'msg91-captcha-container', isConnected: true }
  const captchaNode2 = { id: 'msg91-captcha-container', isConnected: true }
  let activeCaptchaNode = captchaNode1
  let captchaVerified = true
  let sentChannel = null
  let sendCount = 0
  let initCount = 0

  const consoleCapture = captureConsole()
  globalThis.document = {
    body: {},
    head: { appendChild: () => {} },
    getElementById: (id) => (id === 'msg91-captcha-container' ? activeCaptchaNode : null),
    querySelector: () => null,
    createElement: () => ({ remove() {} }),
    addEventListener: () => {},
  }
  globalThis.window = {
    isCaptchaVerified: () => captchaVerified,
    initSendOTP: (cfg) => {
      initCount += 1
      globalThis.window.getWidgetData = () => ({
        otpLength: 4,
        captchaValidations: 1,
        widgetType: { value: '2', name: 'Custom' },
        processes: [{ processVia: { value: '5' }, channel: { value: '11', name: 'SMS' } }],
      })
      globalThis.window.sendOtp = (_id, ok, fail) => {
        sendCount += 1
        if (sendCount === 1) {
          ok({ type: 'success' })
          return
        }
        // Simulate OTPWidget.reportFailure array + config.failure pair on second call
        fail(['Provider failure'])
        cfg.failure({ status: 429, type: 'error', code: '408', message: 'IPBlocked', reqId: 'req-abc-123' })
      }
      globalThis.window.retryOtp = (ch, ok) => {
        sentChannel = ch
        ok({ type: 'success' })
      }
      globalThis.window.verifyOtp = (code, ok, fail) => {
        if (code === '1234') ok({ type: 'success', message: 'widget-access-token' })
        else fail({ message: 'Invalid OTP for 5678 token=abcdef1234567890abcdef' })
      }
      return {}
    },
  }

  try {
    const mod = await import(`../src/services/msg91Widget.js?full=${Date.now()}`)
    const env = { VITE_MSG91_TOKEN_AUTH: 'test_widget_token_auth_secret_12345' }

    // Initial OTP request
    await mod.initMsg91Widget(env)
    await mod.sendWidgetOtp('9876543210')
    assert.equal(initCount, 1)
    assert.equal(sendCount, 1)

    // Resend uses custom widget SMS channel '11'
    await mod.retryWidgetOtp()
    assert.equal(sentChannel, '11')

    // OTP verification succeeds
    const token = await mod.verifyWidgetOtp('1234')
    assert.equal(token, 'widget-access-token')

    // Disconnect old captcha container and mount new one -> triggers clean re-init before next send
    captchaNode1.isConnected = false
    activeCaptchaNode = captchaNode2
    captchaVerified = false
    await assert.rejects(
      () => mod.sendWidgetOtp('9876543210'),
      (err) => err.code === 'OTP_CAPTCHA_REQUIRED',
    )
    assert.equal(initCount, 2)

    // Captcha completed -> provider IPBlock triggers safe diagnostics without leaking phone/secrets
    captchaVerified = true
    await assert.rejects(
      () => mod.sendWidgetOtp('9876543210'),
      (err) => err.isProviderBlock === true && err.message === 'OTP service is temporarily unavailable. Please try again later.',
    )

    const allLogs = consoleCapture.logs.map((entry) => entry.text).join('\n')
    assert.equal(allLogs.includes('req-abc-123'), true)
    assert.equal(allLogs.includes('408'), true)
    assert.equal(allLogs.includes('9876543210'), false)
    assert.equal(allLogs.includes('test_widget_token_auth_secret_12345'), false)
    assert.equal(allLogs.includes('widget-access-token'), false)
  } finally {
    consoleCapture.restore()
  }
})

test('otpCooldown utilities cap at 15s, format 1-second messages, and avoid false countdown on provider blocks', async () => {
  const { clampAppCooldownMs, formatCooldownMessage, classifyOtpCooldownError } = await import(
    `../src/utils/otpCooldown.js?cool=${Date.now()}`
  )
  assert.equal(clampAppCooldownMs(30000), 15000)
  assert.equal(clampAppCooldownMs(10000), 10000)
  assert.equal(formatCooldownMessage(10000), 'Please wait 10 seconds before trying again.')
  assert.equal(formatCooldownMessage(1000), 'Please wait 1 second before trying again.')
  assert.equal(formatCooldownMessage(0), '')

  assert.deepEqual(
    classifyOtpCooldownError({ isProviderBlock: true, code: 'OTP_PROVIDER_BLOCKED', message: 'OTP service is temporarily unavailable. Please try again later.' }),
    { nextCooldownMs: 0, errorMessage: 'OTP service is temporarily unavailable. Please try again later.' },
  )
  assert.deepEqual(classifyOtpCooldownError({ retryAfterMs: 30000, message: 'wait' }), {
    nextCooldownMs: 15000,
    errorMessage: null,
  })
})

test('OtpStep and PhoneStep render visible <= 15s countdown and inline retry UI without error boxes', async () => {
  const vite = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const [{ default: OtpStep }, { default: PhoneStep }] = await Promise.all([
      vite.ssrLoadModule('/src/components/auth/OtpStep.jsx'),
      vite.ssrLoadModule('/src/components/auth/PhoneStep.jsx'),
    ])

    // 30s prop is capped to 15s visible countdown with disabled Resend button
    const otpLockedHtml = renderToStaticMarkup(
      React.createElement(OtpStep, {
        phone: '9876543210',
        resendCooldownMs: 30000,
        onVerify: async () => {},
        onResend: async () => {},
        onChangeNumber: () => {},
      }),
    )
    assert.match(otpLockedHtml, /Please wait 15 seconds before trying again\./)
    assert.match(otpLockedHtml, /<button[^>]*disabled=""[^>]*>Resend code<\/button>/)

    // When countdown reaches zero (0), Resend code button is enabled
    const otpReadyHtml = renderToStaticMarkup(
      React.createElement(OtpStep, {
        phone: '9876543210',
        resendCooldownMs: 0,
        onVerify: async () => {},
        onResend: async () => {},
        onChangeNumber: () => {},
      }),
    )
    assert.equal(/Please wait/.test(otpReadyHtml), false)
    assert.match(otpReadyHtml, /<button type="button" class="text-link">Resend code<\/button>/)

    // PhoneStep init failure shows inline alert text and Try again text link without alert card/box
    const phoneErrHtml = renderToStaticMarkup(
      React.createElement(PhoneStep, {
        onSubmit: async () => {},
        initError: 'OTP service is temporarily unavailable. Please try again later.',
        onRetryInit: () => {},
        ready: false,
      }),
    )
    assert.match(phoneErrHtml, /class="field-error" role="alert"/)
    assert.match(phoneErrHtml, /Try again/)
    assert.equal(/auth-error-block/.test(phoneErrHtml), false)
  } finally {
    await vite.close()
  }
})


test('sendWidgetOtp enforces fresh CAPTCHA tokens, never resets before send, prevents consumed/expired token reuse, and clears stale errors on re-verification', async () => {
  const events = []
  let domToken = 'hcap-token-fresh-1'
  let captchaVerified = true
  let initCalls = 0
  let sendCalls = 0
  const focusListeners = new Set()

  const captchaEl = {
    id: 'msg91-captcha-container',
    isConnected: true,
    nodeType: 1,
    hasChildNodes: () => true,
    querySelector: (selector) => {
      if (selector.includes('iframe')) {
        return { getAttribute: (attr) => (attr === 'data-hcaptcha-response' ? domToken : null) }
      }
      if (selector.includes('textarea')) {
        return { value: domToken }
      }
      return null
    },
  }

  const consoleCapture = captureConsole()
  globalThis.document = {
    body: {},
    head: { appendChild: () => {} },
    getElementById: (id) => (id === 'msg91-captcha-container' ? captchaEl : null),
    querySelector: () => null,
    createElement: () => ({ remove() {} }),
    addEventListener: () => {},
  }
  globalThis.window = {
    isCaptchaVerified: () => captchaVerified,
    addEventListener: (ev, fn) => {
      if (ev === 'focus') focusListeners.add(fn)
    },
    removeEventListener: (ev, fn) => {
      if (ev === 'focus') focusListeners.delete(fn)
    },
    initSendOTP: (cfg) => {
      initCalls += 1
      events.push(`init:${initCalls}`)
      globalThis.window.getWidgetData = () => ({ otpLength: 4, captchaValidations: 1 })
      globalThis.window.sendOtp = (_id, ok, fail) => {
        sendCalls += 1
        events.push(`send:${sendCalls}:verifiedBeforeSend=${captchaVerified}:token=${domToken}`)
        if (sendCalls === 1) {
          // Simulate provider error (IPBlocked 408) followed by OTPWidget.catch resetting CAPTCHA
          captchaVerified = false
          domToken = ''
          events.push('providerResetAfterFailure')
          const errObj = { type: 'error', code: '408', message: 'IPBlocked', reqId: 'req-cap-1' }
          fail(['Failed'])
          cfg.failure(errObj)
          return
        }
        // Call 2: provider unexpectedly failed WITHOUT resetting CAPTCHA
        if (sendCalls === 2) {
          fail({ type: 'error', message: 'Temporary provider error' })
          return
        }
        ok({ type: 'success' })
      }
      globalThis.window.retryOtp = (_ch, ok) => ok({ type: 'success' })
      globalThis.window.verifyOtp = (_c, ok) => ok({ type: 'success', message: 'tok' })
      return {}
    },
  }

  try {
    const mod = await import(`../src/services/msg91Widget.js?captcha=${Date.now()}`)
    const env = { VITE_MSG91_TOKEN_AUTH: 'test_widget_token_auth_secret_12345' }
    await mod.initMsg91Widget(env)

    // Subscribe to verification completions (clears stale UI error on new CAPTCHA verification)
    let clearedCount = 0
    const unsubscribe = mod.subscribeCaptchaVerification(() => {
      clearedCount += 1
    })

    // 1. First OTP attempt: must NOT reset CAPTCHA before window.sendOtp consumes the fresh token
    await assert.rejects(
      () => mod.sendWidgetOtp('9876543210'),
      (err) => err.code === 'OTP_PROVIDER_BLOCKED' && err.isProviderBlock === true,
    )
    assert.equal(initCalls, 1)
    assert.equal(events[1], 'send:1:verifiedBeforeSend=true:token=hcap-token-fresh-1')
    assert.equal(events[2], 'providerResetAfterFailure')

    // 2. Trying to reuse the already-consumed token even if SDK lagged triggers clean reset & rejection
    captchaVerified = true
    domToken = 'hcap-token-fresh-1'
    await assert.rejects(
      () => mod.sendWidgetOtp('9876543210'),
      (err) => err.code === 'OTP_CAPTCHA_REQUIRED',
    )
    assert.equal(sendCalls, 1, 'Consumed token must not be resent to MSG91')
    assert.equal(initCalls, 2)

    // 3. Completing a new CAPTCHA verification notifies subscriber (clears stale error)
    domToken = 'hcap-token-fresh-2'
    captchaVerified = true
    for (const fn of focusListeners) fn()
    assert.equal(clearedCount, 1)

    // 4. Empty DOM token while SDK thinks it's verified -> treated as expired, re-init required
    domToken = ''
    await assert.rejects(
      () => mod.sendWidgetOtp('9876543210'),
      (err) => err.code === 'OTP_CAPTCHA_REQUIRED',
    )
    assert.equal(sendCalls, 1, 'Expired empty DOM token must not be sent to MSG91')
    assert.equal(initCalls, 3)

    // 5. Fresh valid token #2 sends OTP; if provider failed without resetting, msg91Widget resets stale state cleanly
    domToken = 'hcap-token-fresh-2'
    captchaVerified = true
    await assert.rejects(
      () => mod.sendWidgetOtp('9876543210'),
      (err) => err.code === 'OTP_SEND_FAILED',
    )
    assert.equal(sendCalls, 2)
    assert.equal(initCalls, 4, 'Stale CAPTCHA still marked verified after failed send must reset for next retry')

    // Logs must never contain the actual CAPTCHA token values
    const allLogs = consoleCapture.logs.map((entry) => entry.text).join('\n')
    assert.equal(allLogs.includes('hcap-token-fresh-1'), false)
    assert.equal(allLogs.includes('hcap-token-fresh-2'), false)
    unsubscribe()
  } finally {
    consoleCapture.restore()
  }
})
