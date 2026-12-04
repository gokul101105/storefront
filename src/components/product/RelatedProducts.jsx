import { useEffect, useState } from 'react'
import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getRelatedProducts } from '../../services/productService'

export default function RelatedProducts({ product }) {
  const [related, setRelated] = useState(null)

  useEffect(() => {
    let current = true
    getRelatedProducts(product, 4)
      .then((rows) => {
        if (current) setRelated(rows)
      })
      .catch(() => {
        if (current) setRelated([])
      })
    return () => {
      current = false
    }
  }, [product])

  if (!related || related.length === 0) return null

  return (
    <section className="wrap section">
      <SectionHeader title="You may also like" linkText="Shop all" linkTo="/shop" />
      <ProductGrid products={related} />
    </section>
  )
}
