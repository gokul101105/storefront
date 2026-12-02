import banners from '../data/banners.json'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

function resolveAssetUrl(url) {
  if (!url || /^(https?:)?\/\//i.test(url)) return url
  return API_URL + url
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
    imageUrl: resolveAssetUrl(banner.imageUrl),
    imageUrlMobile: resolveAssetUrl(banner.imageUrlMobile)
  }))
}
