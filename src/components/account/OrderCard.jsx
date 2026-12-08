import { Link } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import StatusBadge from './StatusBadge'
import OrderActions from './OrderActions'
import ImageWithFallback from '../shared/ImageWithFallback'
import { useCartStore } from '../../store/cartStore'
import { useToastStore } from '../../store/toastStore'
import { orderItemImage } from '../../lib/orderDisplay'
import { formatPrice, formatDate } from '../../lib/format'

const VISIBLE_ITEMS = 2

export default function OrderCard({ order, products, onUpdated }) {
  const addItem = useCartStore((s) => s.addItem)
  const showToast = useToastStore((s) => s.showToast)
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0)
  const visibleItems = order.items.slice(0, VISIBLE_ITEMS)
  const extraCount = order.items.length - visibleItems.length
  const deliveredAt = order.status === 'DELIVERED' ? order.timeline?.find((e) => e.status === 'DELIVERED')?.at : null
  const canBuyAgain = order.status === 'DELIVERED' || order.status === 'CANCELLED'

  function handleBuyAgain() {
    order.items.forEach((item) => addItem(item.productId, item.size, item.qty))
    showToast('Added to your bag')
  }

  return (
    <article className="order-card">
      <div className="order-card-head">
        <div>
          <Link to={`/account/orders/${order.orderId}`} className="order-card-id">
            {order.orderId}
          </Link>
          <p className="muted order-card-date">Placed {formatDate(order.placedAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="order-card-items">
        {visibleItems.map((item, i) => {
          const product = products.find((p) => p.id === item.productId)
          const name = item.productName || product?.name || item.productId
          return (
            <div className="order-card-item" key={`${item.productId}-${item.size}-${i}`}>
              <ImageWithFallback
                src={orderItemImage(item, product)}
                alt={name}
                width="80"
                height="96"
                className="order-card-item-image"
              />
              <div className="order-card-item-info">
                <span className="order-card-item-name">{name}</span>
                <span className="muted">
                  {item.color && `${item.color} · `}Size {item.size} · Qty {item.qty}
                </span>
              </div>
              <span className="order-card-item-price">{formatPrice(item.price * item.qty)}</span>
            </div>
          )
        })}
        {extraCount > 0 && <p className="muted order-card-more">+{extraCount} more item{extraCount === 1 ? '' : 's'}</p>}
      </div>

      <div className="order-card-foot">
        <div className="order-card-totals">
          <strong>{formatPrice(order.total)}</strong>
          <span className="muted">
            {itemCount} item{itemCount === 1 ? '' : 's'}
            {deliveredAt && ` · Delivered ${formatDate(deliveredAt)}`}
          </span>
        </div>
        <div className="order-card-actions">
          {canBuyAgain && (
            <button className="button secondary" type="button" onClick={handleBuyAgain}>
              <RotateCcw size={15} aria-hidden="true" /> Buy again
            </button>
          )}
          <OrderActions order={order} onUpdated={onUpdated} />
          <Link className="button dark" to={`/account/orders/${order.orderId}`}>
            View Order Details
          </Link>
        </div>
      </div>
    </article>
  )
}
