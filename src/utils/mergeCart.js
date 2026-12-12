// Cart line items are always `{ productId, size, qty }` (see cartStore.js) —
// there is no custom-design/artwork field on a cart line at all (custom
// designs are a separate lead-capture flow, untied to the cart), so merging
// only ever needs to dedupe/sum by (productId, size).
export function mergeGuestCartIntoCustomerCart(localItems = [], serverItems = []) {
  const merged = new Map()
  for (const item of serverItems) {
    merged.set(item.productId + ':' + item.size, { ...item })
  }
  for (const item of localItems) {
    const key = item.productId + ':' + item.size
    const existing = merged.get(key)
    merged.set(key, existing ? { ...existing, qty: existing.qty + item.qty } : { ...item })
  }
  return [...merged.values()]
}
