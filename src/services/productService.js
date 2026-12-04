import products from '../data/products.json'

export const SHOP_SECTION_TAGS = [
  ['new', 'New Arrivals'],
  ['bestseller', 'Best Sellers'],
  ['trending', 'Trending Now'],
  ['featured', 'Featured Products'],
  ['limited-edition', 'Limited Edition'],
  ['back-in-stock', 'Back in Stock'],
  ['offers', 'Offers'],
]

export function getProducts() {
  return products
}

export function getProductBySlug(slug) {
  return products.find((p) => p.slug === slug) ?? null
}

export function getProductsByIds(ids) {
  return ids.map((id) => products.find((p) => p.id === id)).filter(Boolean)
}

export function getSelectedProductIds(searchParams) {
  const ids = searchParams.get('products') ?? ''
  return [...new Set(ids.split(',').map((id) => id.trim()).filter(Boolean))]
}

export function getRelatedProducts(product, limit = 4) {
  return products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, limit)
}

export function isSoldOut(product) {
  return Object.values(product.stock).every((qty) => qty === 0)
}

export function isNew(product) {
  return product.tags.includes('new')
}

export function getPriceBounds() {
  const prices = products.map((p) => p.price)
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

// filters: { category, size, color, minPrice, maxPrice, tag, q }
export function filterProducts(list, filters = {}, { curated = false } = {}) {
  return list.filter((p) => {
    if (filters.category && p.category !== filters.category) return false
    if (filters.size && (p.stock[filters.size] ?? 0) === 0) return false
    if (filters.color && p.color !== filters.color) return false
    if (filters.tag === 'offers') {
      if (!(p.price < p.mrp)) return false
    } else if (!curated && filters.tag && !p.tags.includes(filters.tag)) return false
    if (filters.tag === 'back-in-stock' && isSoldOut(p)) return false
    if (filters.minPrice && p.price < Number(filters.minPrice)) return false
    if (filters.maxPrice && p.price > Number(filters.maxPrice)) return false
    if (filters.q) {
      const q = filters.q.toLowerCase()
      if (!p.name.toLowerCase().includes(q)) return false
    }
    return true
  })
}

export function sortProducts(list, sort) {
  const sorted = [...list]
  if (sort === 'price-asc') return sorted.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') return sorted.sort((a, b) => b.price - a.price)
  if (sort === 'newest') return sorted.sort((a, b) => (isNew(b) ? 1 : 0) - (isNew(a) ? 1 : 0))
  return sorted
}

export function paginateProducts(list, page = 1, perPage = 12) {
  const start = (page - 1) * perPage
  return {
    items: list.slice(start, start + perPage),
    total: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / perPage)),
    page,
  }
}
