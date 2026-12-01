import { Link } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { getCartTotals } from '../lib/cartTotals'
import CartItem from '../components/cart/CartItem'
import CouponBox from '../components/cart/CouponBox'
import PriceSummary from '../components/cart/PriceSummary'
import EmptyState from '../components/shared/EmptyState'
import Button from '../components/shared/Button'

export default function Cart() {
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode)

  if (lines.length === 0) {
    return (
      <div className="content-width px-4 py-20">
        <EmptyState
          title="Your cart is empty"
          text="Browse products and add something you like."
          action={
            <Link to="/shop">
              <Button>Shop Now</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="content-width px-4 py-10 grid md:grid-cols-3 gap-10">
      <div className="md:col-span-2">
        <h1 className="font-display uppercase text-3xl font-extrabold mb-6">Your Cart</h1>
        {lines.map(({ item, product }) => (
          <CartItem
            key={`${item.productId}-${item.size}`}
            item={item}
            product={product}
            onQtyChange={updateQty}
            onRemove={removeItem}
          />
        ))}
      </div>
      <div>
        <CouponBox />
        <PriceSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} />
        <Link to="/checkout" className="block mt-6">
          <Button className="w-full">Proceed to Checkout</Button>
        </Link>
      </div>
    </div>
  )
}
