import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { getOrderById } from '../services/orderService'
import { useAuthStore } from '../store/authStore'
// After checkout, `/account/orders/:id` is unreachable for guests (no
// session) — guests and registered customers alike are sent to the public
// Track Order page instead, with the order id prefilled.
import StatusBadge from '../components/account/StatusBadge'
import EmptyState from '../components/shared/EmptyState'
import { formatPrice } from '../lib/format'

export default function OrderResult() {
  const { id } = useParams()
  const location = useLocation()
  const phone = useAuthStore((s) => s.phone)
  const needsFetch = !location.state?.order && id !== 'preview'
  // undefined = not resolved yet, null = resolved and doesn't exist.
  const [order, setOrder] = useState(location.state?.order ?? (needsFetch ? undefined : null))

  useEffect(() => {
    if (!needsFetch) return
    let current = true
    getOrderById(id, phone)
      .then((result) => {
        if (current) setOrder(result)
      })
      .catch(() => {
        if (current) setOrder(null)
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, phone])

  if (order === undefined) return null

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
            <Link className="button" to={`/track-order?orderId=${encodeURIComponent(order.orderId)}`}>
              Track this order
            </Link>
          ) : (
            <>
              <Link className="button" to="/checkout">
                Retry payment
              </Link>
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
