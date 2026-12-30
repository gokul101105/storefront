export const FREE_SHIPPING_THRESHOLD = 999
const STANDARD_SHIPPING = 79

export function calculateDiscount(subtotal, coupon) {
  if (!coupon) return 0
  if (subtotal < Number(coupon.minOrder || 0)) return 0
  const discount = coupon.type === 'flat'
    ? Number(coupon.amount) || 0
    : (subtotal * (Number(coupon.percent) || 0)) / 100
  return Math.min(subtotal, Math.round(discount))
}

export function calculateShipping(subtotal, discount, settings = {}) {
  const threshold = Number(settings.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD)
  const fee = Number(settings.shippingFee ?? STANDARD_SHIPPING)
  return subtotal - discount >= threshold ? 0 : fee
}

export function calculateTotal(subtotal, discount, shipping) {
  return subtotal - discount + shipping
}
