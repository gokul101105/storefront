import PriceSummary from '../cart/PriceSummary'
import { formatPrice } from '../../lib/format'

export default function CheckoutSummary({ lines, subtotal, discount, shipping, total, children }) {
  return (
    <aside className="summary">
      <h2>Order summary</h2>
      {lines.map(({ item, product }) => (
        <div className="sum-row" key={`${item.productId}-${item.size}`}>
          <span>
            {product.name}
            <small>
              {item.kind === 'custom' ? `${item.color} · ` : ''}Size {item.size} · Qty {item.qty}
            </small>
          </span>
          <span>{formatPrice(product.price * item.qty)}</span>
        </div>
      ))}
      <PriceSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} />
      {children}
    </aside>
  )
}
