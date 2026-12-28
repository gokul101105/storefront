const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:4000'
const BASE = `${API_URL}/api/auth/customer`
const AUTH_REQUEST_TIMEOUT_MS = 15000
const MAX_COOLDOWN_MS = 15000

function safeApiOrigin() {
  try {
    return new URL(API_URL, 'http://localhost').origin
  } catch {
    return 'unknown'
  }
}

function logAuthFailure(event, details = {}) {
  console.error('[Customer Auth]', {
    event,
    operation: details.operation || 'unknown',
    source: details.source || 'unknown',
    ...(details.status !== undefined ? { status: details.status } : {}),
    ...(details.code ? { code: details.code } : {}),
    ...(details.online !== undefined ? { online: details.online } : {}),
    ...(details.errorName ? { errorName: details.errorName } : {}),
    apiOrigin: safeApiOrigin(),
  })
}

async function parseOrThrow(response, operation) {
  const body = await response.json().catch(() => null)
  if (response.ok) return body

  const code = body?.code
  const isTimeout = response.status === 504 || code === 'MSG91_TIMEOUT'
  const isServerError = response.status >= 500 && !isTimeout

  logAuthFailure('http_error', {
    operation,
    source: isServerError || isTimeout ? 'backend' : 'application',
    status: response.status,
    code,
    online: typeof navigator !== 'undefined' ? navigator.onLine : undefined,
  })

  let message = body?.message || 'Something went wrong. Please try again.'
  if (isTimeout) {
    message = 'Request timed out. Please try again.'
  } else if (isServerError) {
    message = 'Verification service temporarily unavailable. Please try again shortly.'
  }

  const error = new Error(message)
  error.code = code || (isTimeout ? 'AUTH_TIMEOUT' : isServerError ? 'SERVICE_UNAVAILABLE' : undefined)
  error.fields = body?.fields
  error.status = response.status
  if (typeof body?.retryAfterMs === 'number' && body.retryAfterMs > 0) {
    error.retryAfterMs = Math.min(body.retryAfterMs, MAX_COOLDOWN_MS)
  }
  throw error
}

function request(path, options = {}) {
  const signal =
    options.signal
    ?? (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(AUTH_REQUEST_TIMEOUT_MS)
      : undefined)

  return fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...(signal ? { signal } : {}),
    ...options,
  }).then(
    (response) => parseOrThrow(response, path),
    (err) => {
      const online = typeof navigator !== 'undefined' ? navigator.onLine : undefined
      const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError'
      const isOffline = online === false

      logAuthFailure('fetch_rejected', {
        operation: path,
        source: isTimeout ? 'timeout' : isOffline ? 'network_offline' : 'backend_or_cors',
        errorName: err?.name || 'Error',
        online,
      })

      if (isTimeout) {
        throw Object.assign(new Error('Request timed out. Please try again.'), { code: 'AUTH_TIMEOUT' })
      }
      if (isOffline) {
        throw Object.assign(new Error('Connection problem. Please check your internet and retry.'), { code: 'AUTH_NETWORK' })
      }
      throw Object.assign(
        new Error('Verification service temporarily unavailable. Please try again shortly.'),
        { code: 'AUTH_SERVICE_UNAVAILABLE' }
      )
    }
  )
}

const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) })

export const sendOtp = (phone) => post('/otp/send', { phone, purpose: 'login' })
export const verifyOtp = (phone, code) => post('/otp/verify', { phone, code })
export const verifyMsg91Login = (accessToken) => post('/otp/msg91', { accessToken })
export const completeProfile = (verificationTicket, name, email) =>
  post('/profile/complete', { verificationTicket, name, email })

export const googleSignIn = (idToken) => post('/google', { idToken })
export const linkGoogleWithMobile = (googleLinkTicket, accessToken) =>
  post('/google/link-with-mobile', { googleLinkTicket, accessToken })
export const createSeparateGoogleAccount = (googleLinkTicket) =>
  post('/google/create-separate', { googleLinkTicket })

export const me = () => request('/me')
export const logout = () => request('/logout', { method: 'POST' })
export const logoutAll = () => request('/logout-all', { method: 'POST' })

export const changeMobileRequest = (newPhone) => post('/mobile/change/request', { newPhone })
export const changeMobileVerify = (newPhone, code) => post('/mobile/change/verify', { newPhone, code })
export const changeMobileMsg91 = (accessToken) => post('/mobile/change/msg91', { accessToken })

export const linkGoogle = (idToken) => post('/google/link', { idToken })
export const unlinkGoogle = () => request('/google/link', { method: 'DELETE' })
