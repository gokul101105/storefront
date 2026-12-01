import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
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
      setError('Enter the 6-digit code')
      return
    }
    if (!verifyOtp(otp)) {
      setError('That code is incorrect. Use 123456 for this demo.')
      return
    }
    navigate(from, { replace: true })
  }

  if (step === 'otp') {
    return (
      <form className="otp-form" onSubmit={handleOtpSubmit}>
        <label>
          Verification code
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <small>Sent to {phone}. Use 123456 for this demo.</small>
        </label>
        {error && <span className="field-error">{error}</span>}
        <div className="otp-actions">
          <button className="button" type="submit">
            Verify and continue
          </button>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setStep('phone')
              setOtp('')
              setError(null)
            }}
          >
            Change number
          </button>
        </div>
      </form>
    )
  }

  return (
    <form className="otp-form" onSubmit={handlePhoneSubmit}>
      <label>
        Mobile number
        <input
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel-national"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <small>We send a 6-digit code to this number.</small>
      </label>
      {error && <span className="field-error">{error}</span>}
      <button className="button" type="submit">
        Send code
      </button>
    </form>
  )
}
