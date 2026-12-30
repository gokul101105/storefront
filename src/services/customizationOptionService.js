const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

function resolveUploadUrl(url) {
  return url && url.startsWith('/uploads/') ? API_URL + url : url
}

export async function getCustomizationOptions() {
  const response = await fetch(`${API_URL}/api/custom-options?active=true`)
  if (!response.ok) throw new Error('Could not load customization options.')
  const rows = await response.json()
  return rows.map((row) => ({ ...row, imageUrl: resolveUploadUrl(row.imageUrl) }))
}
