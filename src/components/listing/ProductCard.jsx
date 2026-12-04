import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react'
import ImageWithFallback from '../shared/ImageWithFallback'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut, isNew } from '../../services/productService'
import { SWATCH_HEX } from '../../lib/swatches'

// A product with no real photo uploaded yet shows an "Add photo" tag
// instead of a blank/broken image — once an admin uploads one, imageUrl is
// set and the real photo takes over automatically.
export default function ProductCard({ product }) {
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
          ) : (
            isNew(product) && <span className="tag">NEW</span>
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
        {(product.colors ?? [{ name: product.color, hex: SWATCH_HEX[product.color] }]).map((c) => (
          <i key={c.name} title={c.name} aria-hidden="true" style={{ background: c.hex ?? SWATCH_HEX[c.name] ?? '#ccc' }} />
        ))}
      </div>
    </article>
  )
}
