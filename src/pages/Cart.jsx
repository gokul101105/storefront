import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, RotateCcw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { getCartTotals } from '../lib/cartTotals'
import { FREE_SHIPPING_THRESHOLD } from '../lib/pricing'
import { formatPrice } from '../lib/format'
import { getProducts } from '../services/productService'
import CartItem from '../components/cart/CartItem'
import CouponBox from '../components/cart/CouponBox'
import PriceSummary from '../components/cart/PriceSummary'
import EmptyState from '../components/shared/EmptyState'
import { DEFAULT_STORE_SETTINGS, getStoreSettings } from '../services/storeSettingsService'

export default function Cart() {
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const coupon = useCartStore((s) => s.coupon)
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const [products, setProducts] = useState(null)
  const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE_SETTINGS)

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

  useEffect(() => {
    getStoreSettings().then(setStoreSettings).catch(() => {})
  }, [])

  // Remove saved items whose product is no longer available
  useEffect(() => {
    if (!products?.length) return
    const shown = getCartTotals(items, couponCode, products, coupon, storeSettings).lines.map((line) => line.item)
    if (shown.length !== items.length) useCartStore.setState({ items: shown })
  }, [items, couponCode, coupon, products, storeSettings])

  if (products === null) return null

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode, products, coupon, storeSettings)

  if (lines.length === 0) {
    return (
      <div className="wrap inner">
        <EmptyState
          icon={<ShoppingBag size={24} aria-hidden="true" />}
          title="Your bag is empty"
          text="Browse the catalogue and add something you like."
          action={
            <Link className="button" to="/shop">
              Continue shopping
            </Link>
          }
        />
      </div>
    )
  }

  const itemCount = lines.reduce((sum, { item }) => sum + item.qty, 0)

  return (
    <div className="wrap inner">
      <div className="cart-heading">
        <h1>
          Shopping bag <span className="cart-heading-count">({itemCount} item{itemCount === 1 ? '' : 's'})</span>
        </h1>
      </div>
      <div className="cart-layout">
        <div>
          {lines.map(({ item, product }) => (
            <CartItem
              key={`${item.kind === 'custom' ? item.customRequestId : item.productId}-${item.size}`}
              item={item}
              product={product}
              onQtyChange={updateQty}
              onRemove={removeItem}
            />
          ))}
          <div className="bag-actions">
            <Link className="text-link cart-continue" to="/shop">
              <ArrowLeft size={14} aria-hidden="true" /> Continue shopping
            </Link>
          </div>
          {!isLoggedIn && (
            <p className="bag-signin">You can check out as a guest, or sign in to use a saved address.</p>
          )}
        </div>

        <aside className="summary cart-summary-sticky">
          <h2>Price summary</h2>
          <CouponBox />
          <PriceSummary subtotal={subtotal} discount={discount} shipping={shipping} total={total} />
          <Link className="button dark cart-checkout" to="/checkout">
            Proceed to checkout <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <ul className="trust-row">
            <li>
              <Truck size={17} aria-hidden="true" /> Free delivery over {formatPrice(FREE_SHIPPING_THRESHOLD)}
            </li>
            <li>
              <ShieldCheck size={17} aria-hidden="true" /> Secure checkout
            </li>
            <li>
              <RotateCcw size={17} aria-hidden="true" /> 7-day returns
            </li>
          </ul>
        </aside>
      </div>
    </div>
  )
}
