const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export async function getCustomizationOptions() {
  const response = await fetch(`${API_URL}/api/custom-options?active=true`)
  if (!response.ok) throw new Error('Could not load customization options.')
  return response.json()
}
