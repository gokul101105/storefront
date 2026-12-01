import { Link } from 'react-router-dom'
import OrderCard from '../components/account/OrderCard'
import EmptyState from '../components/shared/EmptyState'
import { getOrders } from '../services/orderService'

export default function AccountOrders() {
  const orders = getOrders()

  return (
    <div className="wrap inner">
      <h1>Your orders</h1>
      <nav className="account-nav" aria-label="Account">
        <Link to="/account">Profile</Link>
        <Link to="/account/orders">Orders</Link>
      </nav>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          text="Orders you place will appear here."
          action={
            <Link className="button" to="/shop">
              Start shopping
            </Link>
          }
        />
      ) : (
        <div className="order-list">
          {orders.map((o) => (
            <OrderCard key={o.orderId} order={o} />
          ))}
        </div>
      )}
    </div>
  )
}
