import { formatPrice } from '../../lib/format'

export default function PriceSummary({ subtotal, discount, shipping, total }) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <Row label="Subtotal" value={formatPrice(subtotal)} />
      {discount > 0 && <Row label="Discount" value={`-${formatPrice(discount)}`} />}
      <Row label="Shipping" value={shipping === 0 ? 'Free' : formatPrice(shipping)} />
      <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-muted">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
