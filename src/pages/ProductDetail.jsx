import { Link, useParams } from 'react-router-dom'
import ImageGallery from '../components/product/ImageGallery'
import ProductInfo from '../components/product/ProductInfo'
import RelatedProducts from '../components/product/RelatedProducts'
import EmptyState from '../components/shared/EmptyState'
import { getProductBySlug } from '../services/productService'
import { getCategories } from '../services/categoryService'

export default function ProductDetail() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)

  if (!product) {
    return (
      <div className="wrap inner">
        <EmptyState
          title="Product not found"
          text="This piece is no longer available."
          action={
            <Link className="button" to="/shop">
              Shop all products
            </Link>
          }
        />
      </div>
    )
  }

  const category = getCategories().find((c) => c.slug === product.category)

  return (
    <>
      <div className="wrap inner">
        <p className="crumb">
          <Link to="/">Home</Link> / <Link to={`/shop?category=${product.category}`}>{category?.name ?? 'Shop'}</Link>{' '}
          / {product.name}
        </p>
        <div className="detail-grid">
          <ImageGallery images={[product.imageUrl]} alt={product.name} />
          <ProductInfo product={product} />
        </div>
      </div>
      <RelatedProducts product={product} />
    </>
  )
}
