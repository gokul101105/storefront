const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

async function parseOrThrow(response) {
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)
  throw new Error(body?.message || 'Something went wrong. Please try again.')
}

export function getCustomerCart() {
  return fetch(`${API_URL}/api/auth/customer/cart`, { credentials: 'include' }).then(parseOrThrow)
}

export function replaceCustomerCart(items, couponCode = null) {
  return fetch(`${API_URL}/api/auth/customer/cart`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, couponCode }),
  }).then(parseOrThrow)
}
