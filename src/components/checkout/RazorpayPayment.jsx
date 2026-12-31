import { useState } from 'react'
import { createRazorpayOrder, verifyRazorpayPayment } from '../../services/paymentService'

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true)
  return new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true })
      existing.addEventListener('error', () => resolve(false), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = RAZORPAY_SCRIPT
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function RazorpayPayment({ amount, onBeforeOpen, onSuccess, disabled = false }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function startPayment() {
    if (busy || disabled) return
    if (onBeforeOpen && !onBeforeOpen()) return
    setError('')
    setBusy(true)
    try {
      const loaded = await loadRazorpayScript()
      if (!loaded) throw new Error('Could not load the Razorpay checkout. Check your internet connection.')
      const order = await createRazorpayOrder(Math.round(Number(amount) * 100))
      const payment = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'The Dripp Store',
        description: 'Order payment',
        order_id: order.order_id,
        handler: async (response) => {
          try {
            await verifyRazorpayPayment(response)
            await onSuccess(response)
            setBusy(false)
          } catch (verificationError) {
            setError(verificationError.message)
            setBusy(false)
          }
        },
        modal: { ondismiss: () => setBusy(false) },
        theme: { color: '#111111' },
      })
      payment.on('payment.failed', (response) => {
        setError(response?.error?.description || 'Payment failed. Please try again.')
        setBusy(false)
      })
      payment.open()
    } catch (paymentError) {
      setError(paymentError.message)
      setBusy(false)
    }
  }

  return <fieldset className="payment-methods">
    <legend>Payment</legend>
    <p className="payment-disclosure">Pay securely with Razorpay. Your card, UPI or net-banking details are handled by Razorpay.</p>
    {error && <p className="field-error" role="alert">{error}</p>}
    <button className="button" type="button" disabled={disabled || busy} onClick={startPayment}>
      {busy ? 'Opening secure payment…' : `Pay ₹${Number(amount).toLocaleString('en-IN')}`}
    </button>
  </fieldset>
}
