import { Fragment, useState } from 'react'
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
  const colors = product?.colors ?? []
  const [colorName, setColorName] = useState(colors[0]?.name ?? product?.color)
  const activeImage = colors.find((c) => c.name === colorName)?.imageUrl ?? product?.imageUrl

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
    <Fragment key={slug}>
      <div className="wrap inner">
        <p className="crumb">
          <Link to="/">Home</Link> / <Link to={`/shop?category=${product.category}`}>{category?.name ?? 'Shop'}</Link>{' '}
          / {product.name}
        </p>
        <div className="detail-grid">
          <ImageGallery images={[activeImage]} alt={`${product.name} in ${colorName}`} />
          <ProductInfo product={product} colors={colors} colorName={colorName} onColorChange={setColorName} />
        </div>
      </div>
      <RelatedProducts product={product} />
    </Fragment>
  )
}
