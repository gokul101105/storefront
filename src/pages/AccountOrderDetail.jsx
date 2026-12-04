import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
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
  const [products, setProducts] = useState([])

  // Only used for a graceful product-name lookup below (falls back to the
  // raw id while this is loading), so no loading gate is needed here.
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

  return (
    <div className="narrow inner">
      <p className="crumb">
        <Link to="/account/orders">Orders</Link> / {order.orderId}
      </p>
      <div className="order-card-head">
        <h1>{order.orderId}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="feature-note">Placed {formatDate(order.placedAt)}</p>

      <OrderTimeline status={order.status} />

      <section className="section">
        <h2>Items</h2>
        <table>
          <tbody>
            {order.items.map((item, i) => {
              const product = products.find((p) => p.id === item.productId)
              return (
                <tr key={`${item.productId}-${item.size}-${i}`}>
                  <td>
                    {product?.name ?? item.productId}
                    <br />
                    <small>
                      Size {item.size} · Qty {item.qty}
                    </small>
                  </td>
                  <td style={{ textAlign: 'right' }}>{formatPrice(item.price * item.qty)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <div className="sum-row" style={{ marginTop: '16px' }}>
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

        <OrderActions order={order} onUpdated={setOrder} />
      </section>
    </div>
  )
}
