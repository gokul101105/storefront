import { Fragment, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Ruler } from 'lucide-react'
import ImageGallery from '../components/product/ImageGallery'
import ProductInfo from '../components/product/ProductInfo'
import SizeChartModal from '../components/product/SizeChartModal'
import ProductDetailsAccordions from '../components/product/ProductDetailsAccordions'
import FeatureStrip, { FEATURES } from '../components/home/FeatureStrip'
import ProductReviews from '../components/product/ProductReviews'
import RelatedProducts from '../components/product/RelatedProducts'
import RecentlyViewed from '../components/product/RecentlyViewed'
import ProductFaqs from '../components/product/ProductFaqs'
import EmptyState from '../components/shared/EmptyState'
import ErrorState from '../components/shared/ErrorState'
import ProductDetailSkeleton from '../components/product/ProductDetailSkeleton'
import { getProductBySlug } from '../services/productService'
import { getCategories } from '../services/categoryService'
import { describeFit } from '../lib/productCopy'
import { useRecentlyViewedStore } from '../store/recentlyViewedStore'

export default function ProductDetail() {
  const { slug } = useParams()
  // undefined = not fetched yet, null = fetched and doesn't exist.
  const [product, setProduct] = useState(undefined)
  const [loadError, setLoadError] = useState(false)
  const [retryToken, setRetryToken] = useState(0)
  const [userColorName, setUserColorName] = useState(null)
  const [chartOpen, setChartOpen] = useState(false)
  const addRecentlyViewed = useRecentlyViewedStore((s) => s.addRecentlyViewed)

  useEffect(() => {
    let current = true
    // Reset synchronously so navigating between two product pages (same
    // route component, no remount) doesn't show the previous product's
    // data/colour mid-fetch — intentional, not deferrable to a callback.
    // eslint-disable-next-line react/set-state-in-effect
    setProduct(undefined)
    setLoadError(false)
    setUserColorName(null)
    setChartOpen(false)
    getProductBySlug(slug)
      .then((result) => {
        if (current) setProduct(result)
        if (current && result) addRecentlyViewed(result.id)
      })
      .catch(() => {
        if (current) setLoadError(true)
      })
    return () => {
      current = false
    }
  }, [slug, addRecentlyViewed, retryToken])

  if (loadError) {
    return (
      <div className="wrap inner">
        <ErrorState
          message="This product couldn't be loaded."
          retry={() => setRetryToken((n) => n + 1)}
        />
      </div>
    )
  }

  if (product === undefined) return <ProductDetailSkeleton />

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

  // One real, category-derived highlight plus the same already-approved
  // store-level highlights — not invented per-product specs.
  const highlightItems = [[Ruler, 'Fit', describeFit(product.category)], ...FEATURES.slice(0, 3)]

  return (
    <Fragment key={slug}>
      <div className="wrap inner product-detail-top">
        <p className="crumb">
          <Link to="/">Home</Link> / <Link to={`/shop?category=${product.category}`}>{category?.name ?? 'Shop'}</Link>{' '}
          / {product.name}
        </p>
        <div className="detail-grid">
          {/* Keyed on colorName so switching colours resets which photo is
              active instead of keeping a stale index into the new array. */}
          <ImageGallery key={colorName} images={activeImages} alt={`${product.name} in ${colorName}`} />
          <ProductInfo
            product={product}
            colors={colors}
            colorName={colorName}
            onColorChange={setUserColorName}
            onOpenSizeChart={() => setChartOpen(true)}
          />
        </div>
      </div>
      <ProductDetailsAccordions product={product} onOpenSizeChart={() => setChartOpen(true)} />
      <section className="wrap section">
        <FeatureStrip items={highlightItems} />
      </section>
      <ProductReviews product={product} />
      <RelatedProducts product={product} />
      <RecentlyViewed product={product} />
      <ProductFaqs product={product} />
      <SizeChartModal open={chartOpen} onClose={() => setChartOpen(false)} />
    </Fragment>
  )
}
