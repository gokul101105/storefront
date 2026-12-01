import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { getCartTotals } from '../lib/cartTotals'
import { getAddresses, saveAddress } from '../services/userService'
import { createOrder } from '../services/orderService'
import AddressCard from '../components/checkout/AddressCard'
import AddressForm from '../components/checkout/AddressForm'
import CheckoutSummary from '../components/checkout/CheckoutSummary'
import DemoPayment from '../components/checkout/DemoPayment'
import EmptyState from '../components/shared/EmptyState'

export default function Checkout() {
  const items = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.couponCode)
  const clearCart = useCartStore((s) => s.clearCart)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const navigate = useNavigate()

  const [addresses, setAddresses] = useState(getAddresses())
  const [selectedId, setSelectedId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id)
  const [showForm, setShowForm] = useState(false)

  const { lines, subtotal, discount, shipping, total } = getCartTotals(items, couponCode)

  if (!isLoggedIn) {
    navigate('/login', { state: { from: '/checkout' } })
    return null
  }

  if (lines.length === 0) {
    return (
      <div className="content-width px-4 py-20">
        <EmptyState title="Your cart is empty" text="Add products before checking out." />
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
      items: lines.map(({ item, product }) => ({ productId: product.id, size: item.size, qty: item.qty, price: product.price })),
      subtotal,
      discount,
      shipping,
      total,
    }

    if (success) {
      createOrder(order)
      clearCart()
    }
    navigate(`/order/${order.orderId}/result`, { state: { order } })
  }

  return (
    <div className="content-width px-4 py-10 grid md:grid-cols-3 gap-10">
      <div className="md:col-span-2">
        <h1 className="font-display uppercase text-3xl font-extrabold mb-6">Checkout</h1>

        <h2 className="text-sm font-bold uppercase tracking-wide mb-3">Delivery Address</h2>
        <div className="flex flex-col gap-3 mb-4">
          {addresses.map((a) => (
            <AddressCard key={a.id} address={a} selected={selectedId === a.id} onSelect={setSelectedId} />
          ))}
        </div>

        {showForm ? (
          <AddressForm onSave={handleSaveAddress} onCancel={() => setShowForm(false)} />
        ) : (
          <button onClick={() => setShowForm(true)} className="text-sm font-bold underline">
            Add new address
          </button>
        )}
      </div>

      <div>
        <CheckoutSummary lines={lines} subtotal={subtotal} discount={discount} shipping={shipping} total={total} />
        <DemoPayment onSuccess={() => placeOrder(true)} onFailure={() => placeOrder(false)} />
      </div>
    </div>
  )
}
