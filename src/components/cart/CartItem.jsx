import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'
import QuantityStepper from '../product/QuantityStepper'
import { formatPrice } from '../../lib/format'

export default function CartItem({ item, product, onQtyChange, onRemove }) {
  const lineTotal = product.price * item.qty

  return (
    <div className="flex gap-4 py-4 border-b border-border">
      <Link to={`/products/${product.slug}`} className="w-20 shrink-0">
        <ImageWithFallback src={product.imageUrl} alt={product.name} ratio="4/3" />
      </Link>
      <div className="flex-1">
        <Link to={`/products/${product.slug}`} className="text-sm font-bold">
          {product.name}
        </Link>
        <p className="text-xs text-muted mb-2">Size: {item.size}</p>
        <QuantityStepper
          value={item.qty}
          min={1}
          max={product.stock[item.size] ?? 1}
          onChange={(qty) => onQtyChange(item.productId, item.size, qty)}
        />
      </div>
      <div className="flex flex-col items-end justify-between">
        <span className="text-sm font-bold">{formatPrice(lineTotal)}</span>
        <button onClick={() => onRemove(item.productId, item.size)} className="text-xs font-bold underline">
          Remove
        </button>
      </div>
    </div>
  )
}
