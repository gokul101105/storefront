import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { getCartTotals } from '../lib/cartTotals'
import { getProducts } from '../services/productService'
import CartItem from '../components/cart/CartItem'
import CouponBox from '../components/cart/CouponBox'
import PriceSummary from '../components/cart/PriceSummary'

export default function Cart() {
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const [products, setProducts] = useState(null)

  useEffect(() => {
    let current = true
    getProducts()
      .then((rows) => {
        if (current) setProducts(rows)
      })
      .catch(() => {
        if (current) setProducts([])
      })
    return () => {
      current = false
    }
  }, [])

  if (products === null) return null

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode, products)

  if (lines.length === 0) {
    return (
      <div className="wrap inner">
        <div className="empty">
          <h2>Your bag is empty</h2>
          <p>Browse the catalogue and add something you like.</p>
          <div className="bag-actions">
            <Link className="button" to="/shop">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap inner">
      <h1>Shopping bag</h1>
      <div className="cart-layout">
        <div>
          {lines.map(({ item, product }) => (
            <CartItem
              key={`${item.productId}-${item.size}`}
              item={item}
              product={product}
              onQtyChange={updateQty}
              onRemove={removeItem}
            />
          ))}
          <div className="bag-actions">
            <Link className="text-link" to="/shop">
              Continue shopping
            </Link>
          </div>
          {!isLoggedIn && (
            <p className="bag-signin">You can keep shopping as a guest. Sign in is needed at checkout.</p>
          )}
        </div>

        <aside className="summary">
          <h2>Price summary</h2>
          <CouponBox />
          <PriceSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} />
          <Link className="button" to="/checkout" style={{ width: '100%', marginTop: '10px' }}>
            Proceed to checkout
          </Link>
        </aside>
      </div>
    </div>
  )
}
