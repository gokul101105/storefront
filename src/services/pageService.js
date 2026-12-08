const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export async function getPages() {
  const response = await fetch(`${API_URL}/api/pages?active=true`)
  if (!response.ok) throw new Error('Could not load pages.')
  return response.json()
}

export async function getPageBySlug(slug) {
  const pages = await getPages()
  return pages.find((p) => p.slug === slug) ?? null
}
