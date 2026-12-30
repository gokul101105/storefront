import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import ImageWithFallback from '../shared/ImageWithFallback'
import QuantityStepper from '../product/QuantityStepper'
import { formatPrice } from '../../lib/format'

// Cart lines only ever store productId/size/qty (no colour), so there is no
// "selected variant" to reach for here — this mirrors ProductCard.jsx's own
// fallback chain for the same reason (the shop grid has the same gap): the
// first colour's first photo, then the product's shared image, in the order
// the admin set them.
function cartItemImage(product) {
  return product.colors?.[0]?.images?.[0] || product.imageUrl
}

export default function CartItem({ item, product, onQtyChange, onRemove }) {
  const lineTotal = product.price * item.qty
  const hasMrp = product.mrp > product.price
  const stock = product.stock[item.size] ?? 0
  const lowStock = stock > 0 && item.qty >= stock
  const custom = item.kind === 'custom'
  const image = custom ? (item.images?.[0]?.url || product.imageUrl) : cartItemImage(product)

  return (
    <div className="cart-item">
      {custom ? (
        <div className="cart-item-photo"><ImageWithFallback src={image} alt={product.name} width="280" height="210" /></div>
      ) : (
        <Link to={`/products/${product.slug}`} aria-label={product.name} className="cart-item-photo">
          <ImageWithFallback src={image} alt={product.name} width="280" height="210" />
        </Link>
      )}
      <div className="cart-item-info">
        {custom ? <strong>{product.name}</strong> : <Link to={`/products/${product.slug}`}><strong>{product.name}</strong></Link>}
        <p className="cart-item-meta">
          {custom ? `${item.categoryName || item.category} · ${item.color} · ` : `${product.color} · `}Size {item.size}
        </p>
        <p className="cart-item-unit-price">
          {formatPrice(product.price)}
          {hasMrp && <del>{formatPrice(product.mrp)}</del>}
        </p>
        <QuantityStepper
          value={item.qty}
          min={1}
          max={custom ? 20 : (stock || 1)}
          onChange={(qty) => onQtyChange(custom ? item.customRequestId : item.productId, item.size, qty)}
          itemName={product.name}
        />
        {!custom && lowStock && <small className="cart-item-stock-note">Only {stock} left in stock</small>}
      </div>
      <div className="cart-line-end">
        <span className="cart-line-total">{formatPrice(lineTotal)}</span>
        <button
          type="button"
          className="cart-remove"
          onClick={() => onRemove(custom ? item.customRequestId : item.productId, item.size)}
        >
          <Trash2 size={14} aria-hidden="true" /> Remove
        </button>
      </div>
    </div>
  )
}
