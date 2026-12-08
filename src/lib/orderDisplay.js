// Prefers the photo of the colour actually ordered (the order item snapshot
// keeps its colour name even if the product's catalogue entry changes
// later); falls back to the product's first colour, same chain
// ProductCard.jsx/CartItem.jsx use when no specific colour is known.
export function orderItemImage(item, product) {
  const colors = product?.colors ?? []
  const match = colors.find((c) => c.name === item.color) ?? colors[0]
  return match?.images?.[0] || product?.imageUrl
}

// Groups the real backend statuses (PLACED/PACKED/SHIPPED/DELIVERED/
// CANCELLED/FAILED/RETURN_REQUESTED — see StatusBadge.jsx) into the
// customer-facing buckets the toolbar filters by. Purely a client-side
// grouping of existing statuses — no new backend status is introduced.
export const ORDER_STATUS_FILTERS = [
  ['all', 'All Orders', () => true],
  ['in-progress', 'In Progress', (status) => ['PLACED', 'PACKED', 'SHIPPED', 'RETURN_REQUESTED'].includes(status)],
  ['delivered', 'Delivered', (status) => status === 'DELIVERED'],
  ['cancelled', 'Cancelled', (status) => ['CANCELLED', 'FAILED'].includes(status)],
]
