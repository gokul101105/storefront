import { getCategories } from '../services/categoryService'

// Nav shows Home, Shop All, the first four categories and Custom T-shirts.
// The remaining categories are reached from /categories.
export function getNavLinks() {
  const firstFour = getCategories().slice(0, 4)
  return [
    ['Home', '/'],
    ['Shop All', '/shop'],
    ...firstFour.map((c) => [c.navLabel ?? c.name, `/shop?category=${c.slug}`]),
    ['Custom T-shirts', '/custom'],
  ]
}
