import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { getCartTotals } from '../lib/cartTotals'
import { getProducts } from '../services/productService'
import { getAddresses, saveAddress } from '../services/userService'
import { createOrder } from '../services/orderService'
import AddressCard from '../components/checkout/AddressCard'
import AddressForm from '../components/checkout/AddressForm'
import CheckoutSummary from '../components/checkout/CheckoutSummary'
import DemoPayment from '../components/checkout/DemoPayment'

export default function Checkout() {
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const clearCart = useCartStore((s) => s.clearCart)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const navigate = useNavigate()

  const [addresses, setAddresses] = useState(getAddresses())
  const [selectedId, setSelectedId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id)
  const [showForm, setShowForm] = useState(false)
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

  // Guests may use the bag; sign-in is required only here.
  useEffect(() => {
    if (!isLoggedIn) navigate('/login', { state: { from: '/checkout' }, replace: true })
  }, [isLoggedIn, navigate])

  if (!isLoggedIn || products === null) return null

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode, products)

  if (lines.length === 0) {
    return (
      <div className="wrap inner">
        <div className="empty">
          <h2>Your bag is empty</h2>
          <p>Add products to your bag before checking out.</p>
          <div className="bag-actions">
            <Link className="button" to="/shop">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  function handleSaveAddress(address) {
    const user = saveAddress(address)
    setAddresses(user.addresses)
    setSelectedId(address.id)
    setShowForm(false)
  }

  function placeOrder(success) {
    const order = {
      orderId: `ORD${Date.now()}`,
      status: success ? 'PLACED' : 'FAILED',
      placedAt: new Date().toISOString(),
      items: lines.map(({ item, product }) => ({
        productId: product.id,
        size: item.size,
        qty: item.qty,
        price: product.price,
      })),
      subtotal,
      discount,
      shipping,
      total,
    }

    // A failed payment keeps the bag exactly as it is.
    if (success) {
      createOrder(order)
      clearCart()
    }
    navigate(`/order/${order.orderId}/result`, { state: { order } })
  }

  return (
    <div className="wrap inner">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <div>
          <section>
            <h2>Delivery address</h2>
            <div className="saved-addresses">
              {addresses.map((a) => (
                <AddressCard key={a.id} address={a} selected={selectedId === a.id} onSelect={setSelectedId} />
              ))}
            </div>
            {showForm ? (
              <AddressForm onSave={handleSaveAddress} onCancel={() => setShowForm(false)} />
            ) : (
              <div className="address-actions">
                <button type="button" className="text-link" onClick={() => setShowForm(true)}>
                  Add a new address
                </button>
              </div>
            )}
          </section>

          <DemoPayment onSuccess={() => placeOrder(true)} onFailure={() => placeOrder(false)} />
        </div>

        <CheckoutSummary
          lines={lines}
          subtotal={subtotal}
          discount={discount}
          shipping={shipping}
          total={total}
        />
      </div>
    </div>
  )
}
