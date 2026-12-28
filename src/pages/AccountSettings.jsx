import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AccountSidebar from '../components/account/AccountSidebar'
import OtpStep from '../components/auth/OtpStep'
import GoogleButton from '../components/auth/GoogleButton'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import * as customerAuthService from '../services/customerAuthService'
import { getWidgetOtpLength, initMsg91Widget, retryWidgetOtp, sendWidgetOtp, verifyWidgetOtp } from '../services/msg91Widget'

function ChangeMobileNumber({ currentPhone, onDone }) {
  const [step, setStep] = useState('form')
  const [newPhone, setNewPhone] = useState('')
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)
  const [sdkReady, setSdkReady] = useState(false)
  const [sdkError, setSdkError] = useState(null)

  useEffect(() => {
    let active = true
    initMsg91Widget()
      .then(() => {
        if (active) {
          setSdkReady(true)
          setSdkError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setSdkReady(false)
          setSdkError(err.message)
        }
      })
    return () => {
      active = false
    }
  }, [])

  function handleRequest(e) {
    e.preventDefault()
    if (sending || !sdkReady) return
    if (!/^\d{10}$/.test(newPhone)) {
      setError('Enter a valid 10-digit mobile number')
      return
    }
    setError(null)
    setSending(true)
    sendWidgetOtp(newPhone)
      .then(() => setStep('otp'))
      .catch((err) => setError(err.message))
      .finally(() => setSending(false))
  }

  if (step === 'otp') {
    return (
      <OtpStep
        phone={newPhone}
        otpLength={sdkReady ? getWidgetOtpLength() : 4}
        resendCooldownMs={30000}
        onVerify={(code) =>
          verifyWidgetOtp(code)
            .then((accessToken) => customerAuthService.changeMobileMsg91(accessToken))
            .then((r) => onDone(r.customer))
        }
        onResend={() => retryWidgetOtp()}
        onChangeNumber={() => setStep('form')}
      />
    )
  }

  return (
    <form className="profile-form" onSubmit={handleRequest}>
      <label>
        Current mobile number
        <input type="tel" className="profile-readonly" value={currentPhone} disabled />
      </label>
      <label>
        New mobile number
        <input
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={newPhone}
          onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, ''))}
        />
      </label>
      <div id="msg91-captcha-container" />
      {(error || sdkError) && <span className="field-error">{error || sdkError}</span>}
      <button className="button dark" type="submit" disabled={!sdkReady || sending}>
        {sending ? 'Sending…' : !sdkReady && !sdkError ? 'Loading…' : 'Send verification code'}
      </button>
    </form>
  )
}

export default function AccountSettings() {
  const customer = useAuthStore((s) => s.customer)
  const setCustomer = useAuthStore((s) => s.setCustomer)
  const showToast = useToastStore((s) => s.showToast)
  const [changingNumber, setChangingNumber] = useState(false)
  const hasGoogle = customer?.authMethods?.includes('google')
  const hasMobile = customer?.authMethods?.includes('mobile')

  function handleChangeDone(updated) {
    setCustomer(updated)
    setChangingNumber(false)
    showToast('Mobile number updated')
  }

  function handleLinkGoogle(idToken) {
    customerAuthService
      .linkGoogle(idToken)
      .then((result) => {
        setCustomer(result.customer)
        showToast('Google account linked')
      })
      .catch((err) => showToast(err.message))
  }

  function handleUnlinkGoogle() {
    customerAuthService
      .unlinkGoogle()
      .then((result) => {
        setCustomer(result.customer)
        showToast('Google account unlinked')
      })
      .catch((err) => showToast(err.message))
  }

  if (!customer) return null

  return (
    <div className="wrap inner">
      <p className="crumb">
        <Link to="/">Home</Link> / <Link to="/account">My Account</Link> / Settings
      </p>
      <h1 className="account-heading">Account Settings</h1>
      <p className="account-subtitle">Manage your sign-in methods and mobile number.</p>

      <div className="account-dashboard">
        <AccountSidebar />

        <div className="account-main">
          <section className="order-panel account-card">
            <div className="account-card-head">
              <h2>Mobile Number</h2>
              <p className="muted">
                {hasMobile ? 'Changing your number requires verifying the new one.' : 'Add a verified mobile number to your account.'}
              </p>
            </div>
            {changingNumber ? (
              <ChangeMobileNumber currentPhone={customer.phone} onDone={handleChangeDone} />
            ) : (
              <div className="auth-linked-methods">
                <div className="auth-linked-method">
                  <span>{hasMobile ? customer.phone : 'No mobile number yet'}</span>
                  <button type="button" className="text-link" onClick={() => setChangingNumber(true)}>
                    {hasMobile ? 'Change number' : 'Add mobile number'}
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="order-panel account-card">
            <div className="account-card-head">
              <h2>Linked Sign-in Methods</h2>
              <p className="muted">Mobile OTP is always available once you've added a verified number.</p>
            </div>
            <div className="auth-linked-methods">
              <div className="auth-linked-method">
                <span>Mobile{hasMobile ? ` — ${customer.phone}` : ' — not added'}</span>
                {hasMobile && <span className="status-tag active">Verified</span>}
              </div>
              <div className="auth-linked-method">
                <span>Google{hasGoogle ? ' — linked' : ''}</span>
                {hasGoogle ? (
                  <button type="button" className="text-link" onClick={handleUnlinkGoogle}>
                    Unlink
                  </button>
                ) : (
                  <GoogleButton onCredential={handleLinkGoogle} />
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
