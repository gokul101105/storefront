import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getProducts } from '../../services/productService'

export default function ProductSection({ title, tag, limit = 8 }) {
  const products = getProducts()
    .filter((p) => (tag ? p.tags.includes(tag) : true))
    .slice(0, limit)

  return (
    <section className="content-width px-4 py-16">
      <SectionHeader title={title} linkText="Shop all" linkTo="/shop" />
      <ProductGrid products={products} />
    </section>
  )
}
