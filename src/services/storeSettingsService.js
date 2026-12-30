const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export const DEFAULT_STORE_SETTINGS = { shippingFee: 79, freeShippingThreshold: 999 }

export async function getStoreSettings() {
  const response = await fetch(`${API_URL}/api/settings?public=true`)
  if (!response.ok) throw new Error('Could not load store settings.')
  return { ...DEFAULT_STORE_SETTINGS, ...(await response.json()) }
}
