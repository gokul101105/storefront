import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Clock, CreditCard, MapPin, MessageCircle, Printer, RotateCcw, Search, XCircle } from 'lucide-react'
import OtpStep from '../components/auth/OtpStep'
import TrackingTimeline from '../components/tracking/TrackingTimeline'
import StatusBadge from '../components/account/StatusBadge'
import Dialog from '../components/shared/Dialog'
import { useAuthStore } from '../store/authStore'
import { formatPrice, formatDate } from '../lib/format'
import { whatsappLink } from '../config/support'
import {
  cancelTrackingOrder,
  getTrackingOrder,
  requestTrackingOtp,
  verifyTrackingOtp,
} from '../services/orderTrackingService'

// Public, guest-reachable order lookup. Three states: lookup (order id +
// phone) -> otp -> result. A logged-in customer who owns the order skips
// straight to result via a session-only fetch, no OTP required.
export default function TrackOrderPage() {
  const [searchParams] = useSearchParams()
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const prefilledOrderId = searchParams.get('orderId') ?? ''

  const [step, setStep] = useState('lookup')
  const [checkingSession, setCheckingSession] = useState(isLoggedIn && Boolean(prefilledOrderId))
  const [orderId, setOrderId] = useState(prefilledOrderId)
  const [phone, setPhone] = useState('')
  const [token, setToken] = useState(null)
  const [cooldownMs, setCooldownMs] = useState(60000)
  const [devCode, setDevCode] = useState(undefined)
  const [order, setOrder] = useState(null)
  const [lookupError, setLookupError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [cancelBusy, setCancelBusy] = useState(false)
  const [cancelError, setCancelError] = useState(null)

  useEffect(() => {
    if (!checkingSession) return
    let current = true
    getTrackingOrder(prefilledOrderId, null)
      .then((result) => {
        if (!current) return
        setOrder(result)
        setOrderId(result.orderId)
        setStep('result')
      })
      .catch(() => {})
      .finally(() => {
        if (current) setCheckingSession(false)
      })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleLookupSubmit(e) {
    e.preventDefault()
    if (submitting) return
    if (!orderId.trim() || !/^\d{10}$/.test(phone)) {
      setLookupError('Enter your order ID and a valid 10-digit mobile number.')
      return
    }
    setLookupError(null)
    setSubmitting(true)
    requestTrackingOtp(orderId.trim(), phone)
      .then((result) => {
        setCooldownMs(result.cooldownMs)
        setDevCode(result.devCode)
        setStep('otp')
      })
      .catch((err) => setLookupError(err.message))
      .finally(() => setSubmitting(false))
  }

  function handleOtpVerify(code) {
    return verifyTrackingOtp(orderId.trim(), phone, code).then((result) =>
      getTrackingOrder(orderId.trim(), result.token).then((fetched) => {
        setToken(result.token)
        setOrder(fetched)
        setStep('result')
      }),
    )
  }

  function handleCancelOrder() {
    setCancelBusy(true)
    setCancelError(null)
    cancelTrackingOrder(order.orderId, token)
      .then((updated) => {
        setOrder(updated)
        setConfirmingCancel(false)
      })
      .catch((err) => setCancelError(err.message))
      .finally(() => setCancelBusy(false))
  }

  if (checkingSession) return null

  if (step === 'lookup') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-step">
            <div className="auth-heading">
              <h1>Track your order</h1>
              <p>Enter your order ID and the mobile number used to place it. We'll send a one-time code to verify it's you.</p>
            </div>
            <form className="otp-form" noValidate onSubmit={handleLookupSubmit}>
              <label htmlFor="track-order-id">
                Order ID
                <input
                  id="track-order-id"
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. ORD-123456"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                />
              </label>
              <label htmlFor="track-order-phone">
                Mobile number
                <div className="phone-field">
                  <span className="phone-field-code" aria-hidden="true">
                    🇮🇳 +91
                  </span>
                  <input
                    id="track-order-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="tel-national"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </label>
              {lookupError && (
                <span className="field-error" role="alert">
                  {lookupError}
                </span>
              )}
              <button className="button dark" type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="auth-spinner" aria-hidden="true" /> Sending…
                  </>
                ) : (
                  <>
                    <Search size={16} aria-hidden="true" /> Verify & Track Order
                  </>
                )}
              </button>
            </form>
            <p className="feature-note track-order-help">
              Need help finding your order?{' '}
              {whatsappLink('Hi, I need help finding my order.') ? (
                <a className="text-link" href={whatsappLink('Hi, I need help finding my order.')} target="_blank" rel="noreferrer">
                  Contact support
                </a>
              ) : (
                <Link className="text-link" to="/contact-us">
                  Contact support
                </Link>
              )}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (step === 'otp') {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <OtpStep
            phone={phone}
            resendCooldownMs={cooldownMs}
            devCode={devCode}
            onVerify={handleOtpVerify}
            onResend={() => requestTrackingOtp(orderId.trim(), phone)}
            onChangeNumber={() => setStep('lookup')}
          />
        </div>
      </div>
    )
  }

  // step === 'result'
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0)
  const waCancelled = order.tracking.cancelled

  return (
    <div className="wrap order-detail inner">
      <div className="order-detail-header">
        <div>
          <p className="crumb order-detail-eyebrow">Order tracking</p>
          <h1 className="order-detail-id">{order.orderId}</h1>
          <p className="feature-note">Placed {formatDate(order.placedAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <section className="order-panel">
        <TrackingTimeline tracking={order.tracking} />
        {!waCancelled && order.estimatedDeliveryAt && (
          <p className="order-status-message">Estimated delivery: {formatDate(order.estimatedDeliveryAt)}</p>
        )}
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
              {order.items.map((item, i) => (
                <div className="order-item-row" key={`${item.productId}-${item.size}-${i}`}>
                  <div className="order-item-info">
                    <span className="order-item-name">{item.productName}</span>
                    <p className="muted">
                      {item.color && `${item.color} · `}Size {item.size} · Qty {item.qty}
                    </p>
                    <p className="order-item-price">{formatPrice(item.price)} each</p>
                  </div>
                  <strong className="order-item-total">{formatPrice(item.lineTotal)}</strong>
                </div>
              ))}
            </div>
          </section>

          {(order.customer || order.address || order.city) && (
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
              <button className="button secondary" type="button" onClick={() => window.print()}>
                <Printer size={16} aria-hidden="true" /> Print invoice
              </button>
              {whatsappLink(`Hi, I'd like help with my order ${order.orderId}.`) && (
                <a
                  className="button secondary"
                  href={whatsappLink(`Hi, I'd like help with my order ${order.orderId}.`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" /> Contact support
                </a>
              )}
              {whatsappLink(`Hi, I'd like to request a return/refund for order ${order.orderId}.`) && (
                <a
                  className="button secondary"
                  href={whatsappLink(`Hi, I'd like to request a return/refund for order ${order.orderId}.`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <RotateCcw size={16} aria-hidden="true" /> Request return / refund
                </a>
              )}
              {order.canCancel && (
                <button className="button order-cancel-button" type="button" onClick={() => setConfirmingCancel(true)}>
                  <XCircle size={16} aria-hidden="true" /> Request cancellation
                </button>
              )}
            </div>
            {order.cancelReason && <p className="muted order-cancel-reason">Cancellation reason: {order.cancelReason}</p>}
          </section>
        </div>
      </div>

      <div className="track-order-footer-actions">
        <button
          className="button secondary"
          type="button"
          onClick={() => {
            setOrder(null)
            setOrderId('')
            setPhone('')
            setToken(null)
            setStep('lookup')
          }}
        >
          Track another order
        </button>
        <Link className="button" to="/shop">
          Continue shopping
        </Link>
      </div>

      {confirmingCancel && (
        <Dialog title="Request cancellation?" close={() => (cancelBusy ? null : setConfirmingCancel(false))}>
          <p>This cancels order {order.orderId} and cannot be undone.</p>
          {cancelError && <span className="field-error">{cancelError}</span>}
          <div className="form-actions">
            <button className="button order-cancel-button" type="button" disabled={cancelBusy} onClick={handleCancelOrder}>
              {cancelBusy ? 'Cancelling…' : 'Yes, cancel order'}
            </button>
            <button className="button secondary" type="button" disabled={cancelBusy} onClick={() => setConfirmingCancel(false)}>
              Keep order
            </button>
          </div>
        </Dialog>
      )}

      <section className="print-sheet" aria-label="Invoice">
        <h1>Invoice</h1>
        <div className="print-meta">
          <div>
            <strong>The Dripp Store</strong>
          </div>
          <div>
            <strong>{order.orderId}</strong>
            <p>{formatDate(order.placedAt)}</p>
          </div>
        </div>
        <div className="print-meta">
          <div>
            <strong>Ship to</strong>
            <p>{order.customer}</p>
            <p>{order.address}</p>
            <p>{order.city}</p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Colour</th>
                <th scope="col">Size</th>
                <th scope="col">Quantity</th>
                <th scope="col" className="align-right">
                  Unit price
                </th>
                <th scope="col" className="align-right">
                  Line total
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.productName}</td>
                  <td>{item.color || '—'}</td>
                  <td>{item.size}</td>
                  <td>{item.qty}</td>
                  <td className="align-right">{formatPrice(item.price)}</td>
                  <td className="align-right">{formatPrice(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <dl className="order-totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div>
            <dt>Discount</dt>
            <dd>{order.discount ? '−' + formatPrice(order.discount) : formatPrice(0)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{formatPrice(order.shipping)}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
