import { useEffect, useState } from 'react'
import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getProducts } from '../../services/productService'

export default function ProductSection({ title, tag, limit = 8, linkText = 'Shop all', linkTo = '/shop', className = '' }) {
  const [products, setProducts] = useState(null)

  useEffect(() => {
    let current = true
    getProducts()
      .then((rows) => {
        if (current) setProducts(rows.filter((p) => (tag ? p.tags.includes(tag) : true)).slice(0, limit))
      })
      .catch(() => {
        if (current) setProducts([])
      })
    return () => {
      current = false
    }
  }, [tag, limit])

  // Render nothing while the fetch is in flight (matching the hero
  // banner/category sections above it on Home) rather than flashing
  // ProductGrid's "No products available" empty state before data arrives.
  if (products === null) return null

  return (
    <section className={`wrap section ${className}`.trim()}>
      <SectionHeader title={title} linkText={linkText} linkTo={tag ? `${linkTo}?tag=${tag}` : linkTo} />
      <ProductGrid products={products} />
    </section>
  )
}
