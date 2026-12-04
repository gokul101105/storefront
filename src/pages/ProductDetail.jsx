import { Fragment, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ImageGallery from '../components/product/ImageGallery'
import ProductInfo from '../components/product/ProductInfo'
import RelatedProducts from '../components/product/RelatedProducts'
import EmptyState from '../components/shared/EmptyState'
import { getProductBySlug } from '../services/productService'
import { getCategories } from '../services/categoryService'

export default function ProductDetail() {
  const { slug } = useParams()
  // undefined = not fetched yet, null = fetched and doesn't exist.
  const [product, setProduct] = useState(undefined)
  const [userColorName, setUserColorName] = useState(null)

  useEffect(() => {
    let current = true
    // Reset synchronously so navigating between two product pages (same
    // route component, no remount) doesn't show the previous product's
    // data/colour mid-fetch — intentional, not deferrable to a callback.
    // eslint-disable-next-line react/set-state-in-effect
    setProduct(undefined)
    setUserColorName(null)
    getProductBySlug(slug)
      .then((result) => {
        if (current) setProduct(result)
      })
      .catch(() => {
        if (current) setProduct(null)
      })
    return () => {
      current = false
    }
  }, [slug])

  if (product === undefined) return null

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

  const colors = product.colors ?? []
  // Falls back to the first swatch (then the product's own default colour)
  // until the shopper picks one — recomputed every render so it's always
  // correct once `product` arrives, instead of being locked in by a
  // useState initializer that ran before the fetch resolved.
  const colorName = userColorName ?? colors[0]?.name ?? product.color
  const activeColor = colors.find((c) => c.name === colorName)
  const activeImages = activeColor?.images?.length ? activeColor.images : [product.imageUrl].filter(Boolean)
  const category = getCategories().find((c) => c.slug === product.category)

  return (
    <Fragment key={slug}>
      <div className="wrap inner">
        <p className="crumb">
          <Link to="/">Home</Link> / <Link to={`/shop?category=${product.category}`}>{category?.name ?? 'Shop'}</Link>{' '}
          / {product.name}
        </p>
        <div className="detail-grid">
          {/* Keyed on colorName so switching colours resets which photo is
              active instead of keeping a stale index into the new array. */}
          <ImageGallery key={colorName} images={activeImages} alt={`${product.name} in ${colorName}`} />
          <ProductInfo product={product} colors={colors} colorName={colorName} onColorChange={setUserColorName} />
        </div>
      </div>
      <RelatedProducts product={product} />
    </Fragment>
  )
}
