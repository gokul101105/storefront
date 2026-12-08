import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Clock, Copy, CreditCard, LifeBuoy, MapPin, RotateCcw } from 'lucide-react'
import { getOrderById } from '../services/orderService'
import { getProducts } from '../services/productService'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import { useToastStore } from '../store/toastStore'
import StatusBadge from '../components/account/StatusBadge'
import OrderTimeline from '../components/account/OrderTimeline'
import OrderActions from '../components/account/OrderActions'
import EmptyState from '../components/shared/EmptyState'
import ImageWithFallback from '../components/shared/ImageWithFallback'
import { formatPrice, formatDate } from '../lib/format'
import { orderItemImage } from '../lib/orderDisplay'

const STATUS_MESSAGE = {
  PLACED: 'Your order has been received and is being prepared.',
  PACKED: 'Your order is packed and will ship soon.',
  SHIPPED: 'Your order is on its way.',
  DELIVERED: 'Your order has been delivered.',
  CANCELLED: 'This order was cancelled.',
  FAILED: 'The payment for this order did not go through.',
  RETURN_REQUESTED: 'Your return request is being reviewed.',
}

export default function AccountOrderDetail() {
  const { id } = useParams()
  const phone = useAuthStore((s) => s.phone)
  const navigate = useNavigate()
  const addItem = useCartStore((s) => s.addItem)
  const showToast = useToastStore((s) => s.showToast)
  // undefined = not fetched yet, null = fetched and doesn't exist.
  const [order, setOrder] = useState(undefined)
  const [products, setProducts] = useState([])

  useEffect(() => {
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
  }, [id, phone])

  // Only used for a graceful product-name/image lookup below (falls back to
  // the raw id while this is loading), so no loading gate is needed here.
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

  if (order === undefined) return null

  if (!order) {
    return (
      <div className="wrap inner">
        <EmptyState
          title="Order not found"
          text="We could not find that order."
          action={
            <Link className="button" to="/account/orders">
              Back to orders
            </Link>
          }
        />
      </div>
    )
  }

  function handleBuyAgain() {
    order.items.forEach((item) => addItem(item.productId, item.size, item.qty))
    showToast('Added to your bag')
    navigate('/cart')
  }

  function copyTracking() {
    navigator.clipboard?.writeText(order.tracking)
    showToast('Tracking number copied')
  }

  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0)
  const hasShipment = Boolean(order.courier || order.tracking)
  const hasDeliveryInfo = Boolean(order.customer || order.address || order.city || order.phone)

  return (
    <div className="wrap order-detail inner">
      <Link className="text-link order-detail-back" to="/account/orders">
        <ArrowLeft size={14} aria-hidden="true" /> Back to My Orders
      </Link>

      <div className="order-detail-header">
        <div>
          <p className="crumb order-detail-eyebrow">Order details</p>
          <h1 className="order-detail-id">{order.orderId}</h1>
          <p className="feature-note">Placed {formatDate(order.placedAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <section className="order-panel">
        <OrderTimeline order={order} />
        <p className="order-status-message">{STATUS_MESSAGE[order.status] ?? ''}</p>
      </section>

      <div className="order-detail-grid">
        <div className="order-detail-column">
          <section className="order-panel">
            <div className="order-panel-head">
              <h2>Items</h2>
              <span className="muted">
                {itemCount} item{itemCount === 1 ? '' : 's'}
              </span>
            </div>
            <div className="order-items">
              {order.items.map((item, i) => {
                const product = products.find((p) => p.id === item.productId)
                const name = item.productName || product?.name || item.productId
                const path = product ? `/products/${product.slug}` : null
                return (
                  <div className="order-item-row" key={`${item.productId}-${item.size}-${i}`}>
                    <ImageWithFallback
                      src={orderItemImage(item, product)}
                      alt={name}
                      width="90"
                      height="113"
                      className="order-item-image"
                    />
                    <div className="order-item-info">
                      {path ? (
                        <Link to={path} className="order-item-name">
                          {name}
                        </Link>
                      ) : (
                        <span className="order-item-name">{name}</span>
                      )}
                      <p className="muted">
                        {item.color && `${item.color} · `}Size {item.size} · Qty {item.qty}
                      </p>
                      <p className="order-item-price">{formatPrice(item.price)} each</p>
                    </div>
                    <strong className="order-item-total">{formatPrice(item.price * item.qty)}</strong>
                  </div>
                )
              })}
            </div>
          </section>

          {hasDeliveryInfo && (
            <section className="order-panel">
              <h2>
                <MapPin size={18} aria-hidden="true" /> Delivery address
              </h2>
              <address className="order-address">
                {order.customer && <strong>{order.customer}</strong>}
                {order.address && <span>{order.address}</span>}
                {order.city && <span>{order.city}</span>}
                {order.phone && <span>{order.phone}</span>}
              </address>
            </section>
          )}

          <section className="order-panel">
            <h2>
              <CreditCard size={18} aria-hidden="true" /> Payment
            </h2>
            <div className="sum-row">
              <span>Status</span>
              <span>
                {order.paymentStatus ? (
                  <span className={`status-tag ${order.paymentStatus === 'paid' ? 'done' : 'pending'}`}>
                    {order.paymentStatus === 'paid' ? <Check size={13} aria-hidden="true" /> : <Clock size={13} aria-hidden="true" />}
                    {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                  </span>
                ) : (
                  'Not recorded'
                )}
              </span>
            </div>
            {order.paymentMethod && (
              <div className="sum-row">
                <span>Method</span>
                <span>{order.paymentMethod === 'online' ? 'Online payment' : order.paymentMethod}</span>
              </div>
            )}
          </section>

          {hasShipment && (
            <section className="order-panel">
              <h2>Shipment information</h2>
              {order.courier && (
                <div className="sum-row">
                  <span>Courier</span>
                  <span>{order.courier}</span>
                </div>
              )}
              {order.tracking && (
                <div className="sum-row">
                  <span>Tracking number</span>
                  <span className="order-tracking-value">
                    {order.tracking}
                    <button type="button" className="icon-button" aria-label="Copy tracking number" onClick={copyTracking}>
                      <Copy size={14} aria-hidden="true" />
                    </button>
                  </span>
                </div>
              )}
            </section>
          )}
        </div>

        <div className="order-detail-column">
          <section className="order-panel order-summary-sticky">
            <h2>Order summary</h2>
            <div className="sum-row">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="sum-row">
                <span>Discount</span>
                <span>−{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="sum-row">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</span>
            </div>
            <div className="sum-row total">
              <strong>Total</strong>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </section>

          <section className="order-panel">
            <h2>Order actions</h2>
            <div className="order-actions-list">
              <button className="button secondary" type="button" onClick={handleBuyAgain}>
                <RotateCcw size={16} aria-hidden="true" /> Buy again
              </button>
              <OrderActions order={order} onUpdated={setOrder} />
            </div>
            {order.cancelReason && <p className="muted order-cancel-reason">Cancellation reason: {order.cancelReason}</p>}
          </section>

          <section className="order-panel">
            <h2>
              <LifeBuoy size={18} aria-hidden="true" /> Need help?
            </h2>
            <p className="muted">Questions about this order? We're happy to help.</p>
            <div className="order-support-links">
              <Link className="text-link" to="/contact">
                Contact support
              </Link>
              <Link className="text-link" to="/faq">
                FAQ
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
