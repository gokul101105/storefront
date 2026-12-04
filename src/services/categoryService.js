import categories from '../data/categories.json'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

// Only admin-uploaded images (served from the backend's /uploads) need the
// API origin prefixed; seeded /images/... paths are served by the storefront
// itself and must stay untouched.
function resolveUploadUrl(url) {
  return url && url.startsWith('/uploads/') ? API_URL + url : url
}

export function getCategories() {
  return categories
}

export function getCategoryBySlug(slug) {
  return categories.find((c) => c.slug === slug) ?? null
}

export async function getHomeCategories() {
  const response = await fetch(`${API_URL}/api/categories?active=true`)
  if (!response.ok) throw new Error('Could not load categories.')
  const data = await response.json()
  return data.map((category) => ({ ...category, imageUrl: resolveUploadUrl(category.imageUrl) }))
}
