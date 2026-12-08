import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { getCartTotals } from '../lib/cartTotals'
import { getProducts } from '../services/productService'
import { getUser, saveAddress } from '../services/userService'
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
  const phone = useAuthStore((s) => s.phone)
  const navigate = useNavigate()

  // null = not loaded yet.
  const [user, setUser] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [products, setProducts] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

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
    if (!phone) return
    let current = true
    getUser(phone)
      .then((result) => {
        if (!current) return
        setUser(result)
        setSelectedId(result.addresses.find((a) => a.isDefault)?.id ?? result.addresses[0]?.id)
      })
      .catch(() => {
        if (current) setUser({ phone, name: '', email: '', addresses: [] })
      })
    return () => {
      current = false
    }
  }, [phone])

  // Guests may use the bag; sign-in is required only here.
  useEffect(() => {
    if (!isLoggedIn) navigate('/login', { state: { from: '/checkout' }, replace: true })
  }, [isLoggedIn, navigate])

  if (!isLoggedIn || products === null || user === null) return null

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode, products)
  const addresses = user.addresses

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
    saveAddress(phone, address).then((updatedUser) => {
      setUser(updatedUser)
      setSelectedId(address.id)
      setShowForm(false)
    })
  }

  const selectedAddress = addresses.find((a) => a.id === selectedId)

  function previewOrder(status) {
    return {
      orderId: `PREVIEW${Date.now()}`,
      status,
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
  }

  // A failed/simulated-failed payment never calls the API — nothing is
  // persisted and the bag is kept exactly as it is so the shopper can retry.
  function simulateFailure() {
    navigate(`/order/preview/result`, { state: { order: previewOrder('FAILED') } })
  }

  function placeOrder() {
    if (!selectedAddress) {
      setError('Please add a delivery address before paying.')
      return
    }
    setError(null)
    setSubmitting(true)
    createOrder({
      customer: selectedAddress.name || user.name,
      phone,
      address: selectedAddress.line1,
      city: selectedAddress.city,
      discount,
      items: lines.map(({ item, product }) => ({ productId: product.id, size: item.size, qty: item.qty })),
    })
      .then((order) => {
        clearCart()
        navigate(`/order/${order.orderId}/result`, { state: { order } })
      })
      .catch((err) => {
        setSubmitting(false)
        setError(err.message)
      })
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

          {error && <p className="field-error">{error}</p>}
          <DemoPayment onSuccess={placeOrder} onFailure={simulateFailure} disabled={submitting} />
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
