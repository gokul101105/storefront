import { calculateDiscount, calculateShipping, calculateTotal } from './pricing'

// `products` is the already-fetched catalogue, passed in by the page
// (Cart.jsx/Checkout.jsx) rather than fetched here — keeps this a pure
// function instead of needing every caller to await it.
export function getCartTotals(items, couponCode, products, coupon = null, settings = {}) {
  const lines = items
    .map((item) => item.kind === 'custom'
      ? ({
          item,
          product: {
            id: `custom:${item.customRequestId}`,
            name: item.productName || 'Custom T-shirt',
            price: Number(item.price) || 0,
            mrp: Number(item.price) || 0,
            stock: { [item.size]: 20 },
            imageUrl: item.images?.[0]?.url || '',
            isCustom: true,
          },
        })
      : ({ item, product: products.find((p) => p.id === item.productId) }))
    .filter((line) => line.product)

  const subtotal = lines.reduce((sum, { item, product }) => sum + product.price * item.qty, 0)
  const discount = calculateDiscount(subtotal, couponCode ? coupon : null)
  const shipping = calculateShipping(subtotal, discount, settings)
  const total = calculateTotal(subtotal, discount, shipping)

  return { lines, subtotal, discount, shipping, total }
}
