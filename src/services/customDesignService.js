const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export async function submitCustomDesign(formData) {
  const response = await fetch(`${API_URL}/api/custom-requests`, {
    method: 'POST',
    body: formData,
  })
  if (response.ok) return response.json()
  const body = await response.json().catch(() => null)
  throw new Error(body?.message || 'Something went wrong. Please try again.')
}
