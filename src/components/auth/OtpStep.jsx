import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'

const LENGTH = 6

function maskPhone(phone) {
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 4 ? '+91 •••••' + digits.slice(-4) : phone
}

export default function OtpStep({ phone, onVerify, onResend, onChangeNumber, resendCooldownMs = 30000, devCode }) {
  const [digits, setDigits] = useState(Array(LENGTH).fill(''))
  const [error, setError] = useState(null)
  const [verifying, setVerifying] = useState(false)
  const [resendRemainingMs, setResendRemainingMs] = useState(resendCooldownMs)
  const [currentDevCode, setCurrentDevCode] = useState(devCode)
  const inputRefs = useRef([])

  useEffect(() => {
    setCurrentDevCode(devCode)
  }, [devCode])

  useEffect(() => {
    inputRefs.current[0]?.focus()
  }, [])

  useEffect(() => {
    setResendRemainingMs(resendCooldownMs)
    const interval = setInterval(() => {
      setResendRemainingMs((ms) => Math.max(0, ms - 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [resendCooldownMs])

  function setDigitAt(index, value) {
    setDigits((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  function handleChange(index, value) {
    const digit = value.replace(/\D/g, '').slice(-1)
    setDigitAt(index, digit)
    if (digit && index < LENGTH - 1) inputRefs.current[index + 1]?.focus()
  }

  function handleKeyDown(index, e) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handlePaste(e) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!pasted) return
    e.preventDefault()
    setDigits(Array.from({ length: LENGTH }, (_, i) => pasted[i] ?? ''))
    inputRefs.current[Math.min(pasted.length, LENGTH - 1)]?.focus()
  }

  function submit(e) {
    e.preventDefault()
    if (verifying) return
    const code = digits.join('')
    if (code.length !== LENGTH) {
      setError('Enter the 6-digit code')
      return
    }
    setError(null)
    setVerifying(true)
    onVerify(code)
      .catch((err) => setError(err.message))
      .finally(() => setVerifying(false))
  }

  function handleResend() {
    setError(null)
    onResend()
      .then((result) => {
        setResendRemainingMs(resendCooldownMs)
        setCurrentDevCode(result?.devCode)
      })
      .catch((err) => setError(err.message))
  }

  return (
    <div className="auth-step">
      <button type="button" className="auth-back" onClick={onChangeNumber} aria-label="Back to mobile number">
        <ArrowLeft size={15} aria-hidden="true" /> Back
      </button>

      <div className="auth-heading">
        <h1>Verify your mobile number</h1>
        <p>Enter the 6-digit code sent to {maskPhone(phone)}.</p>
      </div>

      {currentDevCode && (
        <p className="auth-dev-note" role="status">
          [Dev only] No SMS provider is configured — your code is <strong>{currentDevCode}</strong>.
        </p>
      )}

      <form className="otp-form" onSubmit={submit}>
        <div className="otp-boxes" onPaste={handlePaste} role="group" aria-label="Verification code">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              className="otp-box"
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              aria-label={`Digit ${index + 1} of ${LENGTH}`}
            />
          ))}
        </div>
        {error && (
          <span className="field-error" role="alert">
            {error}
          </span>
        )}
        <button className="button dark" type="submit" disabled={verifying}>
          {verifying ? (
            <>
              <span className="auth-spinner" aria-hidden="true" /> Verifying…
            </>
          ) : (
            'Verify & Continue'
          )}
        </button>
        <div className="otp-resend">
          {resendRemainingMs > 0 ? (
            <small>Resend code in {Math.ceil(resendRemainingMs / 1000)}s</small>
          ) : (
            <button type="button" className="text-link" onClick={handleResend}>
              Resend code
            </button>
          )}
          <button type="button" className="text-link" onClick={onChangeNumber}>
            Change mobile number
          </button>
        </div>
      </form>
    </div>
  )
}
