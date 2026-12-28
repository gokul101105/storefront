import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Lock, UserRound } from 'lucide-react'
import { subscribeCaptchaVerification } from '../../services/msg91Widget'
import { classifyOtpCooldownError, formatCooldownMessage } from '../../utils/otpCooldown'
import { useOtpCooldown } from '../../hooks/useOtpCooldown'

export default function PhoneStep({
  onSubmit,
  onGoogle,
  heading,
  lede,
  icon,
  legal = true,
  ready = true,
  initError = null,
  onRetryInit,
  otpLength = 4,
}) {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [cooldownMs, setCooldownMs] = useOtpCooldown(0)
  const submittingRef = useRef(false)

  useEffect(() => {
    if (!ready) return undefined
    return subscribeCaptchaVerification(() => setError(null))
  }, [ready])

  const cooldownSeconds = Math.ceil(cooldownMs / 1000)

  function handleSubmit(e) {
    e.preventDefault()
    if (submittingRef.current || !ready || cooldownSeconds > 0) return
    if (!/^\d{10}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number')
      return
    }
    setError(null)
    submittingRef.current = true
    setSubmitting(true)
    onSubmit(phone)
      .catch((err) => {
        const { nextCooldownMs, errorMessage } = classifyOtpCooldownError(err)
        if (nextCooldownMs !== null) setCooldownMs(nextCooldownMs)
        setError(errorMessage)
      })
      .finally(() => {
        submittingRef.current = false
        setSubmitting(false)
      })
  }

  return (
    <div className="auth-step">
      {heading && (
        <div className="auth-heading">
          {icon && (
            <div className="auth-icon-badge">
              <UserRound size={22} aria-hidden="true" />
            </div>
          )}
          <h1>{heading}</h1>
          {lede && <p>{lede}</p>}
        </div>
      )}

      <form className="otp-form" onSubmit={handleSubmit}>
        <label htmlFor="auth-phone-input">
          Mobile number
          <div className="phone-field">
            <span className="phone-field-code" aria-hidden="true">
              🇮🇳 +91
            </span>
            <input
              id="auth-phone-input"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel-national"
              placeholder="10-digit mobile number"
              aria-label="Mobile number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, ''))
                if (error) setError(null)
              }}
            />
          </div>
          <small>We'll send a {otpLength}-digit verification code.</small>
        </label>
        <div id="msg91-captcha-container" />
        {cooldownSeconds > 0 ? (
          <span className="field-error" role="status">
            {formatCooldownMessage(cooldownMs)}
          </span>
        ) : (
          (error || initError) && (
            <>
              <span className="field-error" role="alert">
                {error || initError}
              </span>
              {!error && initError && onRetryInit && (
                <button
                  type="button"
                  className="text-link auth-retry-link"
                  onClick={() => {
                    setError(null)
                    onRetryInit()
                  }}
                >
                  Try again
                </button>
              )}
            </>
          )
        )}
        <button
          className="button dark"
          type="submit"
          disabled={!ready || submitting || phone.length !== 10 || cooldownSeconds > 0}
        >
          {submitting ? (
            <>
              <span className="auth-spinner" aria-hidden="true" /> Sending…
            </>
          ) : !ready && !initError ? (
            <>
              <span className="auth-spinner" aria-hidden="true" /> Loading…
            </>
          ) : (
            <>
              Continue <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {onGoogle && (
        <>
          <div className="auth-divider">or continue with</div>
          {onGoogle}
        </>
      )}

      {legal && (
        <>
          <p className="auth-legal">
            By continuing, you agree to our <a href="/pages/terms-of-service">Terms of Service</a> and{' '}
            <a href="/pages/privacy-policy">Privacy Policy</a>.
          </p>
          <p className="auth-secure-note">
            <Lock size={12} aria-hidden="true" /> Secure and password-free login.
          </p>
        </>
      )}
    </div>
  )
}
