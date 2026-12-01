import banners from '../data/banners.json'

export function getBanners() {
  return banners
}

export function getBannerByPlacement(placement) {
  return banners.find((b) => b.placement === placement) ?? null
}

export function getBannersByPlacement(placement) {
  return banners.filter((b) => b.placement === placement)
}
