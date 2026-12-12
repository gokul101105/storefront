const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

async function parseOrThrow(response) {
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)
  throw new Error(body?.message || 'Something went wrong. Please try again.')
}

// credentials: 'include' lets a logged-in customer's session override the
// phone for order ownership server-side; guest checkout (no cookie) is
// unaffected.

export function createOrder(payload) {
  return fetch(`${API_URL}/api/orders`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(parseOrThrow)
}

export function getOrders(phone) {
  return fetch(`${API_URL}/api/orders?phone=${encodeURIComponent(phone)}`, { credentials: 'include' }).then(parseOrThrow)
}

export function getOrderById(orderId, phone) {
  return fetch(`${API_URL}/api/orders/${encodeURIComponent(orderId)}?phone=${encodeURIComponent(phone)}`, {
    credentials: 'include',
  }).then((response) => (response.status === 404 ? null : parseOrThrow(response)))
}

export function cancelOrder(orderId, phone) {
  return fetch(`${API_URL}/api/orders/${encodeURIComponent(orderId)}/cancel`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  }).then(parseOrThrow)
}
