const STEPS = [
  ['PLACED', 'Order placed', 'We have your order.'],
  ['SHIPPED', 'Shipped', 'On its way to your address.'],
  ['DELIVERED', 'Delivered', 'Handed over at your address.'],
]

export default function OrderTimeline({ status }) {
  if (status === 'CANCELLED' || status === 'FAILED') {
    return (
      <ol className="status-timeline">
        <li className="done">
          <strong>Order placed</strong>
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
    <ol className="status-timeline">
      {STEPS.map(([step, label, text], index) => {
        const state = index < activeIndex ? 'done' : index === activeIndex ? 'current' : 'upcoming'
        return (
          <li key={step} className={state}>
            <strong>{label}</strong>
            <span>{text}</span>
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
