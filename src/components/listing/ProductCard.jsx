import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut, isNew } from '../../services/productService'

const SWATCHES = {
  Black: '#141414',
  White: '#ffffff',
  Grey: '#9a9a9a',
  Cream: '#efe7d7',
  Beige: '#ddceb4',
  Olive: '#6b6f3c',
  Brown: '#6d4b32',
  Navy: '#20283f',
  Red: '#8f2225',
}

export default function ProductCard({ product }) {
  const soldOut = isSoldOut(product)
  const off = percentOff(product.price, product.mrp)

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`}>
        <div className="product-photo">
          <ImageWithFallback src={product.imageUrl} alt={product.name} width="480" height="600" />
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
      <div className="swatches" aria-label={`Colour: ${product.color}`}>
        <i title={product.color} aria-hidden="true" style={{ background: SWATCHES[product.color] ?? '#ccc' }} />
      </div>
    </article>
  )
}
