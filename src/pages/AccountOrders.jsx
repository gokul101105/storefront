import OrderCard from '../components/account/OrderCard'
import EmptyState from '../components/shared/EmptyState'
import { getOrders } from '../services/orderService'

export default function AccountOrders() {
  const orders = getOrders()

  return (
    <div className="content-width px-4 py-10">
      <h1 className="font-display uppercase text-3xl font-extrabold mb-6">Order History</h1>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" text="Your orders will show up here." />
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((o) => (
            <OrderCard key={o.orderId} order={o} />
          ))}
        </div>
      )}
    </div>
  )
}
