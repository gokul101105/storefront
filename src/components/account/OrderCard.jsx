import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { formatPrice, formatDate } from '../../lib/format'

export default function OrderCard({ order }) {
  return (
    <Link to={`/account/orders/${order.orderId}`} className="block border border-border px-4 py-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold">{order.orderId}</span>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-xs text-muted mb-2">{formatDate(order.placedAt)}</p>
      <p className="text-sm font-bold">{formatPrice(order.total)}</p>
    </Link>
  )
}
