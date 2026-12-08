import { useState } from 'react'
import { XCircle } from 'lucide-react'
import { cancelOrder } from '../../services/orderService'
import { useAuthStore } from '../../store/authStore'
import { useToastStore } from '../../store/toastStore'
import Dialog from '../shared/Dialog'

export default function OrderActions({ order, onUpdated }) {
  const phone = useAuthStore((s) => s.phone)
  const showToast = useToastStore((s) => s.showToast)
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState(null)

  function handleCancel() {
    setBusy(true)
    setError(null)
    cancelOrder(order.orderId, phone)
      .then((updated) => {
        showToast('Order cancelled')
        setConfirming(false)
        onUpdated(updated)
      })
      .catch((err) => setError(err.message))
      .finally(() => setBusy(false))
  }

  if (order.status !== 'PLACED') return null

  return (
    <>
      <button className="button order-cancel-button" type="button" onClick={() => setConfirming(true)}>
        <XCircle size={16} aria-hidden="true" /> Cancel order
      </button>
      {confirming && (
        <Dialog title="Cancel this order?" close={() => (busy ? null : setConfirming(false))}>
          <p>This cancels order {order.orderId} and cannot be undone. Any reserved stock is released back.</p>
          {error && <span className="field-error">{error}</span>}
          <div className="form-actions">
            <button className="button order-cancel-button" type="button" disabled={busy} onClick={handleCancel}>
              {busy ? 'Cancelling…' : 'Yes, cancel order'}
            </button>
            <button className="button secondary" type="button" disabled={busy} onClick={() => setConfirming(false)}>
              Keep order
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
