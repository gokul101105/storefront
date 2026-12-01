import coupons from '../data/coupons.json'

export function validateCoupon(code) {
  return coupons.find((c) => c.code === code.trim().toUpperCase()) ?? null
}
