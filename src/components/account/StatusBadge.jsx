const LABELS = {
  PLACED: 'Placed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURN_REQUESTED: 'Return Requested',
  FAILED: 'Failed',
}

export default function StatusBadge({ status }) {
  return (
    <span className="inline-block text-[11px] font-bold uppercase tracking-wide border border-ink px-3 py-1">
      {LABELS[status] ?? status}
    </span>
  )
}
