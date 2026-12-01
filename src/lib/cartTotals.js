import { getProducts } from '../services/productService'
import { validateCoupon } from '../services/couponService'
import { calculateDiscount, calculateShipping, calculateTotal } from './pricing'

export function getCartTotals(items, couponCode) {
  const products = getProducts()
  const lines = items
    .map((item) => ({ item, product: products.find((p) => p.id === item.productId) }))
    .filter((line) => line.product)

  const subtotal = lines.reduce((sum, { item, product }) => sum + product.price * item.qty, 0)
  const coupon = couponCode ? validateCoupon(couponCode) : null
  const discount = calculateDiscount(subtotal, coupon)
  const shipping = calculateShipping(subtotal, discount)
  const total = calculateTotal(subtotal, discount, shipping)

  return { lines, subtotal, discount, shipping, total }
}
