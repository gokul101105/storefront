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
import { DEFAULT_STORE_SETTINGS, getStoreSettings } from '../services/storeSettingsService'

export default function Checkout() {
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const coupon = useCartStore((s) => s.coupon)
  const clearCart = useCartStore((s) => s.clearCart)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const phone = useAuthStore((s) => s.phone)
  const navigate = useNavigate()

  // null = not loaded yet (and, for a guest, stays null forever — never fetched).
  const [user, setUser] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [products, setProducts] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  // Guest-only: the address (and phone) entered inline, nothing is saved anywhere.
  const [guestAddress, setGuestAddress] = useState(null)
  // A Google-only customer has no stored phone — collected inline here for
  // delivery contact only, same as guest checkout, not saved to the account.
  // (Adding a verified phone to the account itself is Account Settings'
  // existing OTP-gated "Add mobile number" flow.)
  const [checkoutPhone, setCheckoutPhone] = useState('')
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
    // The :phone in this URL is only kept for shape compatibility — the
    // backend always resolves the address book from the session cookie, so
    // this must run for every logged-in customer, including one with no
    // phone on file yet (Google-only sign-in).
    if (!isLoggedIn) return
    let current = true
    getUser(phone || 'me')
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
  }, [isLoggedIn, phone])

  useEffect(() => {
    getStoreSettings().then(setStoreSettings).catch(() => {})
  }, [])

  // Guest checkout is allowed — only wait on the logged-in customer's saved
  // address book when there actually is a logged-in customer to fetch it for.
  if (products === null || (isLoggedIn && user === null)) return null

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode, products, coupon, storeSettings)
  const addresses = isLoggedIn ? user.addresses : []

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
    return saveAddress(phone || 'me', { ...address, phone: effectivePhone }).then((updatedUser) => {
      setUser(updatedUser)
      setSelectedId(address.id)
      setShowForm(false)
    })
  }

  const selectedAddress = isLoggedIn ? addresses.find((a) => a.id === selectedId) : guestAddress
  const needsPhone = isLoggedIn && !phone
  const effectivePhone = isLoggedIn ? phone || checkoutPhone : selectedAddress?.phone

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
    if (needsPhone && !/^\d{10}$/.test(checkoutPhone)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }
    setError(null)
    setSubmitting(true)
    createOrder({
      customer: selectedAddress.name || (isLoggedIn ? user.name : ''),
      phone: effectivePhone,
      address: selectedAddress.line1,
      city: selectedAddress.city,
      discount,
      items: lines.map(({ item }) => item.kind === 'custom'
        ? { kind: 'custom', customRequestId: item.customRequestId }
        : { productId: item.productId, size: item.size, qty: item.qty }),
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
          {needsPhone && (
            <section>
              <h2>Mobile number</h2>
              <label htmlFor="checkout-phone">
                <div className="phone-field">
                  <span className="phone-field-code" aria-hidden="true">
                    🇮🇳 +91
                  </span>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    placeholder="10-digit mobile number"
                    value={checkoutPhone}
                    onChange={(e) => setCheckoutPhone(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
                <small>Needed so we (and the courier) can reach you about this order.</small>
              </label>
            </section>
          )}
          <section>
            <h2>Delivery address</h2>
            {isLoggedIn ? (
              <>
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
              </>
            ) : (
              <AddressForm requirePhone address={guestAddress} onSave={setGuestAddress} />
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
