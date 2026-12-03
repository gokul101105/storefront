import banners from '../data/banners.json'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

// Only admin-uploaded images (served from the backend's /uploads) need the
// API origin prefixed; seeded /images/... paths are served by the storefront
// itself and must stay untouched.
function resolveUploadUrl(url) {
  return url && url.startsWith('/uploads/') ? API_URL + url : url
}

export function getBanners() {
  return banners
}

export function getBannerByPlacement(placement) {
  return banners.find((b) => b.placement === placement) ?? null
}

export function getBannersByPlacement(placement) {
  return banners.filter((b) => b.placement === placement)
}

export async function getHeroBanners() {
  const response = await fetch(`${API_URL}/api/hero-banners?active=true`)
  if (!response.ok) throw new Error('Could not load hero banners.')
  const data = await response.json()
  return data.map((banner) => ({
    ...banner,
    imageUrl: resolveUploadUrl(banner.imageUrl),
    imageUrlMobile: resolveUploadUrl(banner.imageUrlMobile)
  }))
}
