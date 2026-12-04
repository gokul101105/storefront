import SectionHeader from '../shared/SectionHeader'
import ProductGrid from '../listing/ProductGrid'
import { getProducts } from '../../services/productService'

export default function ProductSection({ title, tag, limit = 8, linkText = 'Shop all', linkTo = '/shop', className = '', hidePhoto = false }) {
  const products = getProducts()
    .filter((p) => (tag ? p.tags.includes(tag) : true))
    .slice(0, limit)

  return (
    <section className={`wrap section ${className}`.trim()}>
      <SectionHeader title={title} linkText={linkText} linkTo={tag ? `${linkTo}?tag=${tag}` : linkTo} />
      <ProductGrid products={products} hidePhoto={hidePhoto} />
    </section>
  )
}
