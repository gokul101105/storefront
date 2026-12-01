import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'
import { formatPrice, percentOff } from '../../lib/format'
import { isSoldOut, isNew } from '../../services/productService'

export default function ProductCard({ product }) {
  const soldOut = isSoldOut(product)
  const off = percentOff(product.price, product.mrp)

  return (
    <Link to={`/products/${product.slug}`} className="block group">
      <div className="relative">
        <ImageWithFallback src={product.imageUrl} alt={product.name} ratio="4/3" />
        {soldOut && (
          <span className="absolute top-2 left-2 bg-ink text-white text-[11px] font-bold uppercase px-2 py-1">
            Sold out
          </span>
        )}
        {!soldOut && isNew(product) && (
          <span className="absolute top-2 left-2 bg-white text-ink text-[11px] font-bold uppercase px-2 py-1">
            New
          </span>
        )}
      </div>
      <div className="pt-3">
        <p className="text-sm font-bold">{product.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm font-bold">{formatPrice(product.price)}</span>
          {off > 0 && (
            <>
              <span className="text-sm text-muted line-through">{formatPrice(product.mrp)}</span>
              <span className="text-sm text-muted">{off}% off</span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}
