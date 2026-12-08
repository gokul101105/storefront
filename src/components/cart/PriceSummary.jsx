import { formatPrice } from '../../lib/format'
import { FREE_SHIPPING_THRESHOLD } from '../../lib/pricing'

export default function PriceSummary({ subtotal, discount, shipping, total }) {
  const eligible = Math.max(0, subtotal - discount)
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - eligible)
  const progress = Math.min(100, (eligible / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <>
      {shipping === 0 ? (
        <p className="shipping-progress shipping-progress-done">You’ve unlocked free shipping.</p>
      ) : (
        <div className="shipping-progress">
          <p>Add {formatPrice(remaining)} more for free shipping</p>
          <div className="shipping-progress-track">
            <div className="shipping-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      <div className="sum-row">
        <span>Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="sum-row">
          <span>Discount</span>
          <span>−{formatPrice(discount)}</span>
        </div>
      )}
      <div className="sum-row">
        <span>
          Shipping
          <small>{shipping === 0 ? `Free over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` : 'Standard delivery'}</small>
        </span>
        <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
      </div>
      <div className="sum-row total">
        <strong>Total</strong>
        <strong>{formatPrice(total)}</strong>
      </div>
    </>
  )
}
