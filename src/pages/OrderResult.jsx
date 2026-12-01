import { useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { createOrder, getOrderById } from '../services/orderService'
import { useCartStore } from '../store/cartStore'
import StatusBadge from '../components/account/StatusBadge'
import EmptyState from '../components/shared/EmptyState'
import { formatPrice } from '../lib/format'

export default function OrderResult() {
  const { id } = useParams()
  const location = useLocation()
  const clearCart = useCartStore((s) => s.clearCart)
  const [order, setOrder] = useState(location.state?.order ?? getOrderById(id))

  if (!order) {
    return (
      <div className="wrap inner">
        <EmptyState
          title="Order not found"
          text="We could not find that order."
          action={
            <Link className="button" to="/shop">
              Continue shopping
            </Link>
          }
        />
      </div>
    )
  }

  const success = order.status === 'PLACED'

  function simulateSuccess() {
    const placed = { ...order, status: 'PLACED' }
    createOrder(placed)
    clearCart()
    setOrder(placed)
  }

  function simulateFailure() {
    setOrder({ ...order, status: 'FAILED' })
  }

  return (
    <div className="wrap inner">
      <div className="result-page">
        <StatusBadge status={order.status} />
        <h1>{success ? 'Order placed' : 'Payment failed'}</h1>
        <p>
          Order {order.orderId} · {formatPrice(order.total)}
        </p>
        <p className="feature-note">
          {success
            ? 'This is a demo order. Nothing was charged and nothing ships.'
            : 'Your bag has been kept so you can try again.'}
        </p>
        <div className="buy-actions">
          {success ? (
            <>
              <Link className="button" to={`/account/orders/${order.orderId}`}>
                Track this order
              </Link>
              <button className="button secondary" type="button" onClick={simulateFailure}>
                Simulate failure
              </button>
            </>
          ) : (
            <>
              <button className="button" type="button" onClick={simulateSuccess}>
                Simulate success
              </button>
              <Link className="button secondary" to="/cart">
                Back to bag
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
