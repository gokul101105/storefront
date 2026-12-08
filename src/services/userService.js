const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

async function parseOrThrow(response) {
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)
  throw new Error(body?.message || 'Something went wrong. Please try again.')
}

export function getUser(phone) {
  return fetch(`${API_URL}/api/customers/${encodeURIComponent(phone)}`).then(parseOrThrow)
}

export function saveProfile(phone, profile) {
  return fetch(`${API_URL}/api/customers/${encodeURIComponent(phone)}/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  }).then(parseOrThrow)
}

export async function getAddresses(phone) {
  const user = await getUser(phone)
  return user.addresses
}

export function saveAddress(phone, address) {
  return fetch(`${API_URL}/api/customers/${encodeURIComponent(phone)}/addresses`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(address),
  }).then(parseOrThrow)
}
