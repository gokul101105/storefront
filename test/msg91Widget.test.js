import test from 'node:test'
import assert from 'node:assert/strict'

function setupDom() {
  const appended = []
  globalThis.document = {
    body: {},
    head: {
      appendChild(el) {
        appended.push(el)
        if (typeof el.onload === 'function') el.onload()
      }
    },
    getElementById: () => null,
    querySelector: () => null,
    createElement: () => ({}),
    addEventListener: () => {}
  }
  globalThis.window = {}
  return appended
}

test('initMsg91Widget fails cleanly when VITE_MSG91_TOKEN_AUTH is missing', async () => {
  setupDom()
  const { initMsg91Widget } = await import(`../src/services/msg91Widget.js?missing=${Date.now()}`)
  await assert.rejects(
    () => initMsg91Widget(),
    (err) => /VITE_MSG91_TOKEN_AUTH/.test(err.message)
  )
})

test('getWidgetOtpLength reads dynamic otpLength and defaults to 4', async () => {
  setupDom()
  const { getWidgetOtpLength } = await import(`../src/services/msg91Widget.js?len=${Date.now()}`)
  assert.equal(getWidgetOtpLength(), 4)

  globalThis.window.getWidgetData = () => ({ otpLength: 6 })
  assert.equal(getWidgetOtpLength(), 6)

  globalThis.window.getWidgetData = () => ({ otpLength: 4 })
  assert.equal(getWidgetOtpLength(), 4)
})

test('sendWidgetOtp, retryWidgetOtp, and verifyWidgetOtp wrap window methods and reject on failure', async () => {
  setupDom()
  let sentIdentifier = ''
  let verifiedCode = ''
  globalThis.window.getWidgetData = () => ({ otpLength: 4 })
  globalThis.window.sendOtp = (id, ok) => {
    sentIdentifier = id
    ok({ type: 'success' })
  }
  globalThis.window.retryOtp = (_ch, ok) => ok({ type: 'success' })
  globalThis.window.verifyOtp = (code, ok, fail) => {
    verifiedCode = code
    if (code === '1234') ok({ type: 'success', message: 'widget-access-token' })
    else fail({ message: 'Invalid OTP' })
  }

  const { sendWidgetOtp, retryWidgetOtp, verifyWidgetOtp } = await import(`../src/services/msg91Widget.js?ok=${Date.now()}`)
  await sendWidgetOtp('9876543210')
  assert.equal(sentIdentifier, '919876543210')

  await retryWidgetOtp()

  const token = await verifyWidgetOtp('1234')
  assert.equal(verifiedCode, '1234')
  assert.equal(token, 'widget-access-token')

  await assert.rejects(() => verifyWidgetOtp('9999'), (err) => err.message === 'Invalid OTP')
})
