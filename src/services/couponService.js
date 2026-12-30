const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export async function validateCoupon(code) {
  const normalized = String(code ?? '').trim().toUpperCase()
  if (!normalized) return null
  const response = await fetch(`${API_URL}/api/coupons?active=true&code=${encodeURIComponent(normalized)}`)
  if (!response.ok) return null
  const rows = await response.json()
  return rows[0] ?? null
}
