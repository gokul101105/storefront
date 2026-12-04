import { Link } from 'react-router-dom'
import { ImagePlus } from 'lucide-react'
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

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`}>
        <div className="product-photo">
          {!product.imageUrl ? (
            <span className="product-photo-placeholder">
              <ImagePlus size={26} aria-hidden="true" />
              Add photo
            </span>
          ) : (
            <ImageWithFallback src={product.imageUrl} alt={product.name} width="480" height="600" />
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
