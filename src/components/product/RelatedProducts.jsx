import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getRelatedProducts } from '../../services/productService'

export default function RelatedProducts({ product }) {
  const related = getRelatedProducts(product, 4)
  if (related.length === 0) return null

  return (
    <section className="content-width px-4 py-16">
      <SectionHeader title="You May Also Like" />
      <ProductGrid products={related} />
    </section>
  )
}
