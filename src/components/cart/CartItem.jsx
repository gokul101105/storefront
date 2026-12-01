import { Link } from 'react-router-dom'
import ImageWithFallback from '../shared/ImageWithFallback'
import QuantityStepper from '../product/QuantityStepper'
import { formatPrice } from '../../lib/format'

export default function CartItem({ item, product, onQtyChange, onRemove }) {
  const lineTotal = product.price * item.qty

  return (
    <div className="cart-item">
      <Link to={`/products/${product.slug}`} aria-label={product.name}>
        <ImageWithFallback src={product.imageUrl} alt={product.name} width="200" height="150" />
      </Link>
      <div>
        <Link to={`/products/${product.slug}`}>
          <strong>{product.name}</strong>
        </Link>
        <p>
          Size {item.size} · {product.color}
        </p>
        <QuantityStepper
          value={item.qty}
          min={1}
          max={product.stock[item.size] ?? 1}
          onChange={(qty) => onQtyChange(item.productId, item.size, qty)}
          itemName={product.name}
        />
      </div>
      <div className="cart-line-end">
        <span>{formatPrice(lineTotal)}</span>
        <button
          type="button"
          className="text-link cart-remove"
          onClick={() => onRemove(item.productId, item.size)}
        >
          Remove
        </button>
      </div>
    </div>
  )
}
