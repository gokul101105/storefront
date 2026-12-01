import PriceSummary from '../cart/PriceSummary'
import { formatPrice } from '../../lib/format'

export default function CheckoutSummary({ lines, subtotal, discount, shipping, total }) {
  return (
    <div>
      <h2 className="font-display uppercase text-2xl font-extrabold mb-4">Order Summary</h2>
      <div className="flex flex-col gap-2 mb-4">
        {lines.map(({ item, product }) => (
          <div key={`${item.productId}-${item.size}`} className="flex justify-between text-sm">
            <span>{product.name} ({item.size}) x{item.qty}</span>
            <span>{formatPrice(product.price * item.qty)}</span>
          </div>
        ))}
      </div>
      <PriceSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} />
    </div>
  )
}
