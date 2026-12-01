import { useState } from 'react'
import { validateCoupon } from '../../services/couponService'
import { useCartStore } from '../../store/cartStore'

export default function CouponBox() {
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const couponCode = useCartStore((s) => s.couponCode)
  const applyCoupon = useCartStore((s) => s.applyCoupon)
  const removeCoupon = useCartStore((s) => s.removeCoupon)

  function handleApply(event) {
    event.preventDefault()
    const coupon = validateCoupon(code)
    if (!coupon) {
      setError('That coupon code is not valid.')
      return
    }
    setError(null)
    setCode('')
    applyCoupon(coupon.code)
  }

  if (couponCode) {
    return (
      <div className="coupon-applied">
        <span>Coupon {couponCode} applied</span>
        <button type="button" className="text-link" onClick={removeCoupon}>
          Remove
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleApply}>
      <div className="coupon-row">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Coupon code"
          aria-label="Coupon code"
        />
        <button className="button secondary" type="submit">
          Apply
        </button>
      </div>
      {error && <span className="field-error">{error}</span>}
    </form>
  )
}
