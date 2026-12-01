import { useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { createOrder, getOrderById } from '../services/orderService'
import { useCartStore } from '../store/cartStore'
import Button from '../components/shared/Button'
import StatusBadge from '../components/account/StatusBadge'

export default function OrderResult() {
  const { id } = useParams()
  const location = useLocation()
  const clearCart = useCartStore((s) => s.clearCart)
  const [order, setOrder] = useState(location.state?.order ?? getOrderById(id))

  function retrySuccess() {
    const placed = { ...order, status: 'PLACED' }
    createOrder(placed)
    clearCart()
    setOrder(placed)
  }

  if (!order) {
    return (
      <div className="content-width px-4 py-20 text-center">
        <p className="text-muted">Order not found.</p>
      </div>
    )
  }

  const success = order.status === 'PLACED'

  return (
    <div className="content-width px-4 py-20 text-center flex flex-col items-center gap-4">
      <StatusBadge status={order.status} />
      <h1 className="font-display uppercase text-4xl font-extrabold">
        {success ? 'Order Placed' : 'Payment Failed'}
      </h1>
      <p className="text-muted">Order ID: {order.orderId}</p>

      {success ? (
        <Link to="/account/orders">
          <Button>View Orders</Button>
        </Link>
      ) : (
        <div className="flex gap-3">
          <Button onClick={retrySuccess}>Simulate Success</Button>
          <Link to="/cart" className="min-h-[46px] px-6 flex items-center text-sm font-bold uppercase border border-ink hover:bg-ink hover:text-white transition-colors duration-150">
            Back to Cart
          </Link>
        </div>
      )}
    </div>
  )
}
