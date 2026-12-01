import pages from '../data/pages.json'

export function getPageBySlug(slug) {
  return pages.find((p) => p.slug === slug) ?? null
}
