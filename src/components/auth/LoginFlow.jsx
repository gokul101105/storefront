import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PhoneStep from './PhoneStep'
import OtpStep from './OtpStep'
import ProfileCompleteStep from './ProfileCompleteStep'
import GoogleButton from './GoogleButton'
import { useAuthStore } from '../../store/authStore'
import { useCartStore } from '../../store/cartStore'
import { useToastStore } from '../../store/toastStore'
import { safeReturnPath } from '../../utils/safeReturnPath'
import { mergeGuestCartIntoCustomerCart } from '../../utils/mergeCart'
import { getCustomerCart, replaceCustomerCart } from '../../services/customerCartService'
import * as customerAuthService from '../../services/customerAuthService'
import {
  getWidgetOtpLength,
  initMsg91Widget,
  MAX_APP_COOLDOWN_MS,
  retryWidgetOtp,
  sendWidgetOtp,
  verifyWidgetOtp,
} from '../../services/msg91Widget'

async function mergeCartAfterLogin() {
  try {
    const server = await getCustomerCart()
    const merged = mergeGuestCartIntoCustomerCart(useCartStore.getState().items, server.items)
    useCartStore.setState({ items: merged })
    await replaceCustomerCart(merged, useCartStore.getState().couponCode)
  } catch {
    // A failed cart merge should never block a successful sign-in — the
    // customer still has their local cart, it just didn't sync this time.
  }
}

export default function LoginFlow({ returnTo }) {
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [cooldownMs, setCooldownMs] = useState(MAX_APP_COOLDOWN_MS)
  const [devCode, setDevCode] = useState(undefined)
  const [verificationTicket, setVerificationTicket] = useState(null)
  const [sdkReady, setSdkReady] = useState(false)
  const [sdkError, setSdkError] = useState(null)
  const mountedRef = useRef(true)
  const navigate = useNavigate()
  const setCustomer = useAuthStore((s) => s.setCustomer)

  const loadWidget = useCallback((isActive) => {
    return initMsg91Widget()
      .then(() => {
        if (isActive()) {
          setSdkReady(true)
          setSdkError(null)
        }
      })
      .catch((err) => {
        if (isActive()) {
          setSdkReady(false)
          setSdkError(err.message)
        }
      })
  }, [])

  useEffect(() => {
    mountedRef.current = true
    let active = true
    if (step === 'phone') {
      void loadWidget(() => active)
    }
    return () => {
      active = false
      mountedRef.current = false
    }
  }, [loadWidget, step])

  const retryInit = useCallback(() => {
    setSdkError(null)
    void loadWidget(() => mountedRef.current)
  }, [loadWidget])

  const finish = useCallback(
    async (customer) => {
      setCustomer(customer)
      await mergeCartAfterLogin()
      navigate(safeReturnPath(returnTo), { replace: true })
    },
    [navigate, returnTo, setCustomer],
  )

  async function handlePhoneSubmit(enteredPhone) {
    await sendWidgetOtp(enteredPhone)
    setPhone(enteredPhone)
    setCooldownMs(MAX_APP_COOLDOWN_MS)
    setDevCode(undefined)
    setStep('otp')
  }

  async function handleOtpVerify(code) {
    const accessToken = await verifyWidgetOtp(code)
    if (import.meta.env.DEV) {
      console.info('[MSG91 OTP] Widget OTP verified; verifying access token with backend...')
    }
    const result = await customerAuthService.verifyMsg91Login(accessToken)
    if (result.status === 'returning') return finish(result.customer)
    setVerificationTicket(result.verificationTicket)
    setStep('profile')
  }

  async function handleProfileSubmit({ name, email }) {
    const result = await customerAuthService.completeProfile(verificationTicket, name, email)
    return finish(result.customer)
  }

  async function handleGoogleCredential(idToken) {
    try {
      const result = await customerAuthService.googleSignIn(idToken)
      return finish(result.customer)
    } catch (error) {
      // GoogleButton surfaces its own script-load failures inline; a
      // verification failure (suspended account, invalid token) has no
      // form to show inline, so it goes through the toast instead.
      useToastStore.getState().showToast(error.message)
    }
  }

  const otpLength = sdkReady ? getWidgetOtpLength() : 4

  if (step === 'otp') {
    return (
      <OtpStep
        phone={phone}
        otpLength={otpLength}
        resendCooldownMs={cooldownMs}
        devCode={devCode}
        onVerify={handleOtpVerify}
        onResend={() => retryWidgetOtp()}
        onChangeNumber={() => setStep('phone')}
      />
    )
  }

  if (step === 'profile') {
    return <ProfileCompleteStep phone={phone} onSubmit={handleProfileSubmit} />
  }

  const showGoogle = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID) || import.meta.env.DEV

  return (
    <PhoneStep
      heading="Welcome back"
      lede="Log in or create your account to continue."
      icon
      ready={sdkReady}
      initError={sdkError}
      onRetryInit={retryInit}
      otpLength={otpLength}
      onSubmit={handlePhoneSubmit}
      onGoogle={showGoogle ? <GoogleButton onCredential={handleGoogleCredential} /> : undefined}
    />
  )
}
