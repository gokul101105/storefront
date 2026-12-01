import { useParams } from 'react-router-dom'
import ImageGallery from '../components/product/ImageGallery'
import ProductInfo from '../components/product/ProductInfo'
import RelatedProducts from '../components/product/RelatedProducts'
import EmptyState from '../components/shared/EmptyState'
import { getProductBySlug } from '../services/productService'

export default function ProductDetail() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)

  if (!product) {
    return <EmptyState title="Product not found" />
  }

  return (
    <div>
      <div className="content-width px-4 py-10 grid md:grid-cols-2 gap-10">
        <ImageGallery images={[product.imageUrl]} alt={product.name} />
        <ProductInfo product={product} />
      </div>
      <RelatedProducts product={product} />
    </div>
  )
}
