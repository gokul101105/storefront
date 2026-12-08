export const FREE_SHIPPING_THRESHOLD = 999
const STANDARD_SHIPPING = 79

export function calculateDiscount(subtotal, coupon) {
  if (!coupon) return 0
  return Math.round((subtotal * coupon.percent) / 100)
}

export function calculateShipping(subtotal, discount) {
  return subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING
}

export function calculateTotal(subtotal, discount, shipping) {
  return subtotal - discount + shipping
}
