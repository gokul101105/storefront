const STATUSES = {
  PLACED: ['Placed', 'active'],
  SHIPPED: ['Shipped', 'active'],
  DELIVERED: ['Delivered', 'done'],
  CANCELLED: ['Cancelled', 'ended'],
  RETURN_REQUESTED: ['Return requested', 'halted'],
  FAILED: ['Payment failed', 'ended'],
}

export default function StatusBadge({ status }) {
  const [label, tone] = STATUSES[status] ?? [status, 'pending']
  return <span className={`status-tag ${tone}`}>{label}</span>
}
