import { Check, Package, PackageCheck, PartyPopper, Truck } from 'lucide-react'
import { formatDate } from '../../lib/format'

const STEPS = [
  ['PLACED', 'Order placed', 'We have your order.', Package],
  ['PACKED', 'Packed', 'Your order has been packed and is ready to ship.', PackageCheck],
  ['SHIPPED', 'Shipped', 'On its way to your address.', Truck],
  ['DELIVERED', 'Delivered', 'Handed over at your address.', PartyPopper],
]

export default function OrderTimeline({ order }) {
  const { status, timeline = [] } = order
  const timestampFor = (step) => timeline.find((entry) => entry.status === step)?.at

  if (status === 'CANCELLED' || status === 'FAILED') {
    return (
      <ol className="status-timeline status-timeline-horizontal">
        <li className="done">
          <Check size={16} aria-hidden="true" />
          <strong>Order placed</strong>
          <span>{formatDate(timestampFor('PLACED') ?? order.placedAt)}</span>
        </li>
        <li className="ended">
          <strong>{status === 'CANCELLED' ? 'Cancelled' : 'Payment failed'}</strong>
          <span>
            {status === 'CANCELLED'
              ? 'This order was cancelled before dispatch.'
              : 'The payment did not go through, so nothing was dispatched.'}
          </span>
        </li>
      </ol>
    )
  }

  const activeIndex = status === 'RETURN_REQUESTED' ? STEPS.length - 1 : STEPS.findIndex(([s]) => s === status)

  return (
    <ol className="status-timeline status-timeline-horizontal">
      {STEPS.map(([step, label, text, Icon], index) => {
        // The last step, once reached, is a terminal state (nothing comes
        // after "Delivered") — show it as done/complete rather than
        // "current", which reads as still in progress.
        const reached = index <= activeIndex
        const state = index < activeIndex || (reached && index === STEPS.length - 1) ? 'done' : reached ? 'current' : 'upcoming'
        const at = timestampFor(step)
        return (
          <li key={step} className={state}>
            {state === 'done' ? <Check size={16} aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}
            <strong>{label}</strong>
            {state === 'upcoming' ? <span>{text}</span> : <span>{at ? formatDate(at) : text}</span>}
          </li>
        )
      })}
      {status === 'RETURN_REQUESTED' && (
        <li className="halted">
          <strong>Return requested</strong>
          <span>We are reviewing your return request.</span>
        </li>
      )}
    </ol>
  )
}
