import { useEffect, useState } from 'react'
import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { filterProducts, getProducts, getProductsByIds } from '../../services/productService'

export default function ProductSection({
  title,
  tag,
  productIds,
  limit = 8,
  linkText = 'Shop all',
  linkTo = '/shop',
  className = '',
}) {
  const [products, setProducts] = useState(null)
  const hasProductIds = Boolean(productIds?.length)

  useEffect(() => {
    let current = true
    // filterProducts() already knows "offers" means price < mrp (a computed
    // discount, not a literal stored tag) — matching Shop's ?tag=offers
    // behavior instead of re-deriving tag semantics here.
    const load = hasProductIds
      ? getProductsByIds(productIds)
      : getProducts().then((rows) => (tag ? filterProducts(rows, { tag }) : rows).slice(0, limit))
    load
      .then((rows) => {
        if (current) setProducts(rows)
      })
      .catch(() => {
        if (current) setProducts([])
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag, limit, hasProductIds, productIds?.join(',')])

  // Render nothing while the fetch is in flight (matching the hero
  // banner/category sections above it on Home) rather than flashing
  // ProductGrid's "No products available" empty state before data arrives.
  if (products === null) return null

  return (
    <section className={`wrap section ${className}`.trim()}>
      <SectionHeader title={title} linkText={linkText} linkTo={linkTo} />
      <ProductGrid products={products} />
    </section>
  )
}
