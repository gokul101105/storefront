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
