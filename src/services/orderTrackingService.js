const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
const BASE = `${API_URL}/api/orders/track`

async function parseOrThrow(response) {
  const body = await response.json().catch(() => null)
  if (response.ok) return body
  const error = new Error(body?.message || 'Something went wrong. Please try again.')
  error.code = body?.code
  error.status = response.status
  throw error
}

// The access token is a short-lived, order-scoped ticket — sent only as a
// Bearer header, never as a URL query param, and never persisted beyond this
// page's lifetime (held in memory / sessionStorage by the caller, not here).
function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function requestTrackingOtp(orderId, phone) {
  return fetch(`${BASE}/request-otp`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, phone }),
  }).then(parseOrThrow)
}

export function verifyTrackingOtp(orderId, phone, code) {
  return fetch(`${BASE}/verify-otp`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, phone, code }),
  }).then(parseOrThrow)
}

export function verifyTrackingMsg91(orderId, accessToken) {
  return fetch(`${BASE}/verify-msg91`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, accessToken }),
  }).then(parseOrThrow)
}

export function getTrackingOrder(orderId, token) {
  return fetch(`${BASE}/${encodeURIComponent(orderId)}`, {
    credentials: 'include',
    headers: authHeaders(token),
  }).then(parseOrThrow)
}

export function cancelTrackingOrder(orderId, token) {
  return fetch(`${BASE}/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
  }).then(parseOrThrow)
}
