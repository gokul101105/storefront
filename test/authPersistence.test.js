import test from 'node:test'
import assert from 'node:assert/strict'

test('useAuthStore.init restores session via /me with credentials: include', async () => {
  let capturedUrl = ''
  let capturedOpts = null
  globalThis.window = { localStorage: { removeItem() {} } }
  globalThis.fetch = async (url, opts) => {
    capturedUrl = url
    capturedOpts = opts
    return {
      ok: true,
      async json() {
        return { customer: { id: 'c1', phone: '+919876543210', name: 'Asha' } }
      }
    }
  }

  const { useAuthStore } = await import(`../src/store/authStore.js?ok=${Date.now()}`)
  assert.equal(useAuthStore.getState().status, 'idle')

  await useAuthStore.getState().init()
  assert.match(capturedUrl, /\/api\/auth\/customer\/me$/)
  assert.equal(capturedOpts.credentials, 'include')
  assert.equal(useAuthStore.getState().status, 'ready')
  assert.equal(useAuthStore.getState().isLoggedIn, true)
  assert.equal(useAuthStore.getState().phone, '+919876543210')
})

test('useAuthStore.init marks unauthenticated on 401 and logout clears state', async () => {
  globalThis.window = { localStorage: { removeItem() {} } }
  globalThis.fetch = async (url) => {
    if (url.endsWith('/me')) {
      return { ok: false, status: 401, async json() { return { message: 'Sign in to continue.' } } }
    }
    return { ok: true, async json() { return null } }
  }

  const { useAuthStore } = await import(`../src/store/authStore.js?401=${Date.now()}`)
  await useAuthStore.getState().init()
  assert.equal(useAuthStore.getState().status, 'ready')
  assert.equal(useAuthStore.getState().isLoggedIn, false)

  useAuthStore.getState().setCustomer({ id: 'c1', phone: '+919876543210' })
  assert.equal(useAuthStore.getState().isLoggedIn, true)

  await useAuthStore.getState().logout()
  assert.equal(useAuthStore.getState().isLoggedIn, false)
  assert.equal(useAuthStore.getState().customer, null)
})


test('customerAuthService sends expected MSG91 payloads and distinguishes offline network vs timeout vs backend/CORS vs invalid token', async () => {
  const calls = []
  let nextThrow = null
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const setNavigatorOnline = (online) => {
    Object.defineProperty(globalThis, 'navigator', { value: { onLine: online }, configurable: true })
  }
  const prevErr = console.error
  const logged = []
  console.error = (...args) => logged.push(JSON.stringify(args))

  globalThis.fetch = async (url, opts) => {
    if (nextThrow) {
      const err = nextThrow
      nextThrow = null
      throw err
    }
    calls.push({ url, opts })
    return {
      ok: true,
      async json() {
        return { status: 'returning', customer: { id: 'c2', authMethods: ['mobile'] } }
      }
    }
  }

  try {
    const service = await import(`../src/services/customerAuthService.js?verify=${Date.now()}`)
    await service.verifyMsg91Login('secret-msg91-access-token')
    await service.changeMobileMsg91('secret-msg91-change-token')

    assert.equal(calls.length, 2)
    assert.match(calls[0].url, /\/api\/auth\/customer\/otp\/msg91$/)
    assert.equal(calls[0].opts.method, 'POST')
    assert.equal(calls[0].opts.credentials, 'include')
    assert.deepEqual(JSON.parse(calls[0].opts.body), { accessToken: 'secret-msg91-access-token' })
    assert.match(calls[1].url, /\/api\/auth\/customer\/mobile\/change\/msg91$/)

    // Offline -> actual connection error
    setNavigatorOnline(false)
    nextThrow = new TypeError('Failed to fetch')
    await assert.rejects(
      () => service.verifyMsg91Login('secret-msg91-access-token'),
      (err) => err.message === 'Connection problem. Please check your internet and retry.' && err.code === 'AUTH_NETWORK'
    )

    // Online fetch failure (CORS or backend unreachable) -> temporary service error, does not blame internet
    setNavigatorOnline(true)
    nextThrow = new TypeError('Failed to fetch')
    await assert.rejects(
      () => service.verifyMsg91Login('secret-msg91-access-token'),
      (err) =>
        err.message === 'Verification service temporarily unavailable. Please try again shortly.'
        && err.code === 'AUTH_SERVICE_UNAVAILABLE'
    )

    // Timeout
    nextThrow = Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' })
    await assert.rejects(
      () => service.verifyMsg91Login('secret-msg91-access-token'),
      (err) => err.message === 'Request timed out. Please try again.' && err.code === 'AUTH_TIMEOUT'
    )

    // Backend 504 -> timeout; Backend 502 -> temporary service error; 401 -> MSG91 retry message
    globalThis.fetch = async () => ({
      ok: false,
      status: 504,
      async json() {
        return { message: 'SMS verification timed out. Please try again.', code: 'MSG91_TIMEOUT' }
      }
    })
    await assert.rejects(
      () => service.verifyMsg91Login('secret-msg91-access-token'),
      (err) => err.message === 'Request timed out. Please try again.' && err.code === 'MSG91_TIMEOUT'
    )

    globalThis.fetch = async () => ({
      ok: false,
      status: 502,
      async json() {
        return { message: 'Could not reach SMS verification service. Please try again.', code: 'MSG91_UNREACHABLE' }
      }
    })
    await assert.rejects(
      () => service.verifyMsg91Login('secret-msg91-access-token'),
      (err) =>
        err.message === 'Verification service temporarily unavailable. Please try again shortly.'
        && err.code === 'MSG91_UNREACHABLE'
    )

    globalThis.fetch = async () => ({
      ok: false,
      status: 401,
      async json() {
        return { message: 'Mobile verification failed or expired. Please request a new OTP.', code: 'MSG91_TOKEN_INVALID' }
      }
    })
    await assert.rejects(
      () => service.verifyMsg91Login('secret-msg91-access-token'),
      (err) =>
        err.message === 'Mobile verification failed or expired. Please request a new OTP.'
        && err.code === 'MSG91_TOKEN_INVALID'
    )

    // Diagnostic logs must never contain raw access tokens
    const combinedLogs = logged.join('\n')
    assert.equal(combinedLogs.includes('secret-msg91-access-token'), false)
    assert.equal(combinedLogs.includes('secret-msg91-change-token'), false)
  } finally {
    console.error = prevErr
    if (navDesc) Object.defineProperty(globalThis, 'navigator', navDesc)
    else delete globalThis.navigator
  }
})
