import { updateOrderStatus } from '../../services/orderService'
import { useToastStore } from '../../store/toastStore'

export default function OrderActions({ order, onUpdated }) {
  const showToast = useToastStore((s) => s.showToast)

  function handleCancel() {
    const updated = updateOrderStatus(order.orderId, 'CANCELLED')
    showToast('Order cancelled')
    onUpdated(updated)
  }

  function handleReturn() {
    const updated = updateOrderStatus(order.orderId, 'RETURN_REQUESTED')
    showToast('Return requested')
    onUpdated(updated)
  }

  return (
    <div className="flex gap-3 mt-4">
      {order.status === 'PLACED' && (
        <button onClick={handleCancel} className="text-sm font-bold underline">
          Cancel Order
        </button>
      )}
      {order.status === 'DELIVERED' && (
        <button onClick={handleReturn} className="text-sm font-bold underline">
          Return Order
        </button>
      )}
    </div>
  )
}
