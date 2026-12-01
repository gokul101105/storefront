import { useState } from 'react'
import { validateCoupon } from '../../services/couponService'
import { useCartStore } from '../../store/cartStore'

export default function CouponBox() {
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const couponCode = useCartStore((s) => s.couponCode)
  const applyCoupon = useCartStore((s) => s.applyCoupon)
  const removeCoupon = useCartStore((s) => s.removeCoupon)

  function handleApply() {
    const coupon = validateCoupon(code)
    if (!coupon) {
      setError('Invalid coupon code')
      return
    }
    setError(null)
    applyCoupon(coupon.code)
  }

  if (couponCode) {
    return (
      <div className="flex items-center justify-between py-3">
        <span className="text-sm font-bold">Coupon {couponCode} applied</span>
        <button onClick={removeCoupon} className="text-sm font-bold underline">
          Remove
        </button>
      </div>
    )
  }

  return (
    <div className="py-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Coupon code"
          className="flex-1 border border-border px-3 py-2 text-sm"
        />
        <button
          onClick={handleApply}
          className="min-h-[46px] px-6 text-sm font-bold uppercase border border-ink hover:bg-ink hover:text-white transition-colors duration-150"
        >
          Apply
        </button>
      </div>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  )
}
