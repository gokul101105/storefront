import { getProductsByIds } from './productService'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

function resolveUploadUrl(url) {
  return url && (url.startsWith('/uploads/') || url.startsWith('/api/')) ? API_URL + url : url
}

// Shared across concurrent callers on the same page, mirroring
// productService.js's fetchAllProducts in-flight-dedup pattern.
let allRequest = null
function fetchAllCollections() {
  allRequest ??= fetch(`${API_URL}/api/collections?active=true`)
    .then((response) => {
      if (!response.ok) throw new Error('Could not load collections.')
      return response.json()
    })
    .then((rows) => rows.map((c) => ({ ...c, imageUrl: resolveUploadUrl(c.imageUrl) })))
    .finally(() => {
      allRequest = null
    })
  return allRequest
}

export function getCollections() {
  return fetchAllCollections()
}

export async function getCollectionBySlug(slug) {
  const all = await fetchAllCollections()
  return all.find((c) => c.slug === slug) ?? null
}

export async function getCollectionProducts(slug) {
  const collection = await getCollectionBySlug(slug)
  if (!collection) return []
  return getProductsByIds(collection.productIds)
}
