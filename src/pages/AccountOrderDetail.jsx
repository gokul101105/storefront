import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { getOrderById } from '../services/orderService'
import { getProducts } from '../services/productService'
import StatusBadge from '../components/account/StatusBadge'
import OrderTimeline from '../components/account/OrderTimeline'
import OrderActions from '../components/account/OrderActions'
import EmptyState from '../components/shared/EmptyState'
import { formatPrice, formatDate } from '../lib/format'

export default function AccountOrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(getOrderById(id))
  const products = getProducts()

  if (!order) {
    return <EmptyState title="Order not found" />
  }

  return (
    <div className="content-width px-4 py-10 max-w-2xl">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-display uppercase text-3xl font-extrabold">{order.orderId}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-xs text-muted mb-6">{formatDate(order.placedAt)}</p>

      <OrderTimeline status={order.status} />

      <div className="flex flex-col gap-2 my-6">
        {order.items.map((item, i) => {
          const product = products.find((p) => p.id === item.productId)
          return (
            <div key={i} className="flex justify-between text-sm">
              <span>{product?.name ?? item.productId} ({item.size}) x{item.qty}</span>
              <span>{formatPrice(item.price * item.qty)}</span>
            </div>
          )
        })}
      </div>

      <p className="font-bold">Total: {formatPrice(order.total)}</p>

      <OrderActions order={order} onUpdated={setOrder} />
    </div>
  )
}
