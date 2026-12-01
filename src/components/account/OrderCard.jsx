import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { formatPrice, formatDate } from '../../lib/format'

export default function OrderCard({ order }) {
  return (
    <article className="order-card">
      <div className="order-card-head">
        <h3>{order.orderId}</h3>
        <StatusBadge status={order.status} />
      </div>
      <p>
        Placed {formatDate(order.placedAt)} · {order.items.length} item
        {order.items.length === 1 ? '' : 's'} · {formatPrice(order.total)}
      </p>
      <Link className="text-link" to={`/account/orders/${order.orderId}`}>
        View order
      </Link>
    </article>
  )
}
