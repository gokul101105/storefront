import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Button from '../shared/Button'
import { useAuthStore } from '../../store/authStore'

export default function LoginForm() {
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState(null)
  const requestOtp = useAuthStore((s) => s.requestOtp)
  const verifyOtp = useAuthStore((s) => s.verifyOtp)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/account'

  function handlePhoneSubmit(e) {
    e.preventDefault()
    if (!/^\d{10}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number')
      return
    }
    setError(null)
    requestOtp(phone)
    setStep('otp')
  }

  function handleOtpSubmit(e) {
    e.preventDefault()
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit OTP')
      return
    }
    if (!verifyOtp(otp)) {
      setError('Incorrect OTP. Use 123456 for this demo.')
      return
    }
    navigate(from, { replace: true })
  }

  if (step === 'otp') {
    return (
      <form onSubmit={handleOtpSubmit} className="flex flex-col gap-4 max-w-sm">
        <p className="text-sm text-muted">OTP sent to {phone}. Use 123456 for this demo.</p>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="6-digit OTP"
          className="border border-border px-3 py-2 text-sm"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit">Verify OTP</Button>
      </form>
    )
  }

  return (
    <form onSubmit={handlePhoneSubmit} className="flex flex-col gap-4 max-w-sm">
      <input
        type="tel"
        inputMode="numeric"
        maxLength={10}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="10-digit mobile number"
        className="border border-border px-3 py-2 text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit">Send OTP</Button>
    </form>
  )
}
