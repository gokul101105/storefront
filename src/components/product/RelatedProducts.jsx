import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getRelatedProducts } from '../../services/productService'

export default function RelatedProducts({ product }) {
  const related = getRelatedProducts(product, 4)
  if (related.length === 0) return null

  return (
    <section className="wrap section">
      <SectionHeader title="You may also like" linkText="Shop all" linkTo="/shop" />
      <ProductGrid products={related} />
    </section>
  )
}
