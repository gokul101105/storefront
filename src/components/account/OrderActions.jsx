import { updateOrderStatus } from '../../services/orderService'
import { useToastStore } from '../../store/toastStore'

export default function OrderActions({ order, onUpdated }) {
  const showToast = useToastStore((s) => s.showToast)

  function apply(status, message) {
    const updated = updateOrderStatus(order.orderId, status)
    showToast(message)
    onUpdated(updated)
  }

  if (order.status !== 'PLACED' && order.status !== 'DELIVERED') return null

  return (
    <div className="address-actions">
      {order.status === 'PLACED' && (
        <button className="button secondary" type="button" onClick={() => apply('CANCELLED', 'Order cancelled')}>
          Cancel order
        </button>
      )}
      {order.status === 'DELIVERED' && (
        <button
          className="button secondary"
          type="button"
          onClick={() => apply('RETURN_REQUESTED', 'Return requested')}
        >
          Request a return
        </button>
      )}
    </div>
  )
}
