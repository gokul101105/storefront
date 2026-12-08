import { Check, Clock, Package, PartyPopper, Truck, X } from 'lucide-react'

const STATUSES = {
  PLACED: ['Placed', 'active', Clock],
  PACKED: ['Packed', 'active', Package],
  SHIPPED: ['Shipped', 'active', Truck],
  DELIVERED: ['Delivered', 'done', PartyPopper],
  CANCELLED: ['Cancelled', 'ended', X],
  RETURN_REQUESTED: ['Return requested', 'halted', Clock],
  FAILED: ['Payment failed', 'ended', X],
}

export default function StatusBadge({ status }) {
  const [label, tone, Icon] = STATUSES[status] ?? [status, 'pending', Clock]
  return (
    <span className={`status-tag ${tone}`}>
      {tone === 'done' ? <Check size={13} aria-hidden="true" /> : <Icon size={13} aria-hidden="true" />}
      {label}
    </span>
  )
}
