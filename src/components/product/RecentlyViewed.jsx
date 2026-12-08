import { useEffect, useState } from 'react'
import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getProductsByIds } from '../../services/productService'
import { useRecentlyViewedStore } from '../../store/recentlyViewedStore'

export default function RecentlyViewed({ product }) {
  const productIds = useRecentlyViewedStore((s) => s.productIds)
  const [viewed, setViewed] = useState([])
  const otherIds = productIds.filter((id) => id !== product.id)
  const key = otherIds.join(',')

  useEffect(() => {
    let current = true
    if (!key) return undefined
    getProductsByIds(key.split(','))
      .then((rows) => {
        if (current) setViewed(rows)
      })
      .catch(() => {
        if (current) setViewed([])
      })
    return () => {
      current = false
    }
  }, [key])

  if (!key || viewed.length === 0) return null

  return (
    <section className="wrap section">
      <SectionHeader title="Recently viewed" />
      <ProductGrid products={viewed} />
    </section>
  )
}
