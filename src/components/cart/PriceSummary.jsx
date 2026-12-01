import { formatPrice } from '../../lib/format'

export default function PriceSummary({ subtotal, discount, shipping, total }) {
  return (
    <>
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
          <small>{shipping === 0 ? 'Free over ₹999' : 'Standard delivery'}</small>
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
