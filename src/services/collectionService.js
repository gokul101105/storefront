import collections from '../data/collections.json'
import { getProductsByIds } from './productService'

export function getCollections() {
  return collections
}

export function getCollectionBySlug(slug) {
  return collections.find((c) => c.slug === slug) ?? null
}

export async function getCollectionProducts(slug) {
  const collection = getCollectionBySlug(slug)
  if (!collection) return []
  return getProductsByIds(collection.productIds)
}
