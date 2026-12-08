import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Heart, ImagePlus } from 'lucide-react'
import ImageWithFallback from '../shared/ImageWithFallback'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut, isNew } from '../../services/productService'
import { swatchColor } from '../../lib/swatches'

// A product with no real photo uploaded yet shows an "Add photo" tag
// instead of a blank/broken image — once an admin uploads one, imageUrl is
// set and the real photo takes over automatically.
// onRemoveWishlist is only passed by the Wishlist page, which renders a
// filled-heart remove button over the photo; every other caller (Shop,
// Home, related products...) leaves it unset and sees no change.
export default function ProductCard({ product, onRemoveWishlist }) {
  const soldOut = isSoldOut(product)
  const off = percentOff(product.price, product.mrp)
  const images = product.colors?.[0]?.images?.length ? product.colors[0].images : [product.imageUrl].filter(Boolean)
  const [active, setActive] = useState(0)

  function goTo(event, nextIndex) {
    event.preventDefault()
    event.stopPropagation()
    setActive((nextIndex + images.length) % images.length)
  }

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`}>
        <div className="product-photo">
          {onRemoveWishlist && (
            <button
              type="button"
              className="product-card-wishlist-remove"
              aria-label="Remove from wishlist"
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
                onRemoveWishlist(product.id)
              }}
            >
              <Heart size={16} aria-hidden="true" fill="currentColor" />
            </button>
          )}
          {images.length === 0 ? (
            <span className="product-photo-placeholder">
              <ImagePlus size={26} aria-hidden="true" />
              Add photo
            </span>
          ) : (
            <>
              <ImageWithFallback src={images[active]} alt={product.name} width="480" height="600" />
              {images.length > 1 && (
                <>
                  <button type="button" className="card-photo-arrow card-photo-arrow-prev" aria-label="Previous image"
                    onClick={(event) => goTo(event, active - 1)}>
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button type="button" className="card-photo-arrow card-photo-arrow-next" aria-label="Next image"
                    onClick={(event) => goTo(event, active + 1)}>
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </>
              )}
            </>
          )}
          {soldOut ? (
            <span className="tag sold-out">SOLD OUT</span>
          ) : isNew(product) ? (
            <span className="tag">NEW</span>
          ) : (
            off > 0 && <span className="tag">OFFER</span>
          )}
        </div>
        <h3>{product.name}</h3>
      </Link>
      <div className="price">
        <strong>{formatPrice(product.price)}</strong>
        {off > 0 && (
          <>
            <del>{formatPrice(product.mrp)}</del>
            <span>{off}% off</span>
          </>
        )}
      </div>
      <div className="swatches" aria-label={`Colours: ${(product.colors ?? [{ name: product.color }]).map((c) => c.name).join(', ')}`}>
        {(product.colors ?? [{ name: product.color }]).map((c) => (
          <i key={c.name} title={c.name} aria-hidden="true" style={{ background: swatchColor(c) }} />
        ))}
      </div>
    </article>
  )
}
