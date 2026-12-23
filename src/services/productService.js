const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

function resolveUploadUrl(url) {
  return url && url.startsWith('/uploads/') ? API_URL + url : url
}

// Maps the admin/backend's richer variant-based shape onto the simple
// single-color-plus-swatches shape every storefront component already
// expects — the first variant is the product's default color/stock,
// `colors[]` provides the swatches (hex omitted; ProductCard already
// falls back to SWATCH_HEX[name] when hex is absent). Each colour also
// carries its own `images[]` (falling back to the shared gallery, then the
// single `imageUrl`) so the product detail gallery can page through every
// photo an admin uploaded for that colour, not just the first one.
function toStorefrontProduct(raw) {
  const [primary] = raw.variants ?? []
  const sharedImages = (raw.images ?? []).map((image) => resolveUploadUrl(image.url)).filter(Boolean)
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    description: raw.description ?? '',
    category: raw.category,
    price: raw.price,
    mrp: raw.mrp,
    tags: raw.tags ?? [],
    color: primary?.color,
    stock: primary?.stock ?? {},
    imageUrl: resolveUploadUrl(raw.imageUrl),
    colors: (raw.variants ?? []).map((variant) => {
      const variantImages = (variant.images ?? []).map((image) => resolveUploadUrl(image.url)).filter(Boolean)
      const images = variantImages.length
        ? variantImages
        : sharedImages.length
          ? sharedImages
          : [resolveUploadUrl(raw.imageUrl)].filter(Boolean)
      return { name: variant.color, hex: variant.hex, imageUrl: images[0], images }
    }),
  }
}

// Shared across getProducts/getProductsByIds/getRelatedProducts so multiple
// consumers on the same page trigger one network request, not one each —
// mirrors contentService.js's getMenuLinks in-flight-dedup pattern. The
// cache is cleared once the request settles (success or failure), so it
// only dedupes calls that are genuinely concurrent — a later call (a new
// page visit, a re-render after navigating back) always re-fetches, so a
// product removed from a category/deleted in admin disappears on the next
// visit instead of lingering for the rest of the browser session.
let allRequest = null
function fetchAllProducts() {
  allRequest ??= fetch(`${API_URL}/api/products?active=true`)
    .then((response) => {
      if (!response.ok) throw new Error('Could not load products.')
      return response.json()
    })
    .then((rows) => rows.map(toStorefrontProduct))
    .finally(() => {
      allRequest = null
    })
  return allRequest
}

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
  return fetchAllProducts()
}

export async function getProductBySlug(slug) {
  const response = await fetch(`${API_URL}/api/products/${slug}?active=true`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Could not load product.')
  return toStorefrontProduct(await response.json())
}

export async function getProductsByIds(ids) {
  const all = await fetchAllProducts()
  return ids.map((id) => all.find((p) => p.id === id)).filter(Boolean)
}

export function getSelectedProductIds(searchParams) {
  const ids = searchParams.get('products') ?? ''
  return [...new Set(ids.split(',').map((id) => id.trim()).filter(Boolean))]
}

export async function getRelatedProducts(product, limit = 4) {
  const all = await fetchAllProducts()
  return all.filter((p) => p.category === product.category && p.id !== product.id).slice(0, limit)
}

export function isSoldOut(product) {
  return Object.values(product.stock).every((qty) => qty === 0)
}

export function isNew(product) {
  return product.tags.includes('new')
}

// Now a pure function over an already-fetched array (dependency injection) —
// callers fetch products once and pass the array in, instead of this
// re-fetching the whole catalogue just to read price bounds.
export function getPriceBounds(products) {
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
