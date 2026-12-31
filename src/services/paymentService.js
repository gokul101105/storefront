const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

async function parseOrThrow(response) {
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)
  throw new Error(body?.message || 'Payment could not be processed.')
}

export function createRazorpayOrder(amount) {
  return fetch(`${API_URL}/api/create-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, receipt: `dripp_${Date.now()}` }),
  }).then(parseOrThrow)
}

export function verifyRazorpayPayment(payment) {
  return fetch(`${API_URL}/api/verify-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payment),
  }).then(parseOrThrow)
}
