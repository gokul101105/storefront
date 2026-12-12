import { useState } from 'react'
import { Link } from 'react-router-dom'
import AccountSidebar from '../components/account/AccountSidebar'
import OtpStep from '../components/auth/OtpStep'
import GoogleButton from '../components/auth/GoogleButton'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import * as customerAuthService from '../services/customerAuthService'

function ChangeMobileNumber({ currentPhone, onDone }) {
  const [step, setStep] = useState('form')
  const [newPhone, setNewPhone] = useState('')
  const [error, setError] = useState(null)
  const [cooldownMs, setCooldownMs] = useState(30000)
  const [devCode, setDevCode] = useState(undefined)

  function handleRequest(e) {
    e.preventDefault()
    if (!/^\d{10}$/.test(newPhone)) {
      setError('Enter a valid 10-digit mobile number')
      return
    }
    setError(null)
    customerAuthService
      .changeMobileRequest(newPhone)
      .then((result) => {
        setCooldownMs(result.cooldownMs)
        setDevCode(result.devCode)
        setStep('otp')
      })
      .catch((err) => setError(err.message))
  }

  if (step === 'otp') {
    return (
      <OtpStep
        phone={newPhone}
        resendCooldownMs={cooldownMs}
        devCode={devCode}
        onVerify={(code) => customerAuthService.changeMobileVerify(newPhone, code).then((r) => onDone(r.customer))}
        onResend={() => customerAuthService.changeMobileRequest(newPhone)}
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
      {error && <span className="field-error">{error}</span>}
      <button className="button dark" type="submit">
        Send verification code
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
