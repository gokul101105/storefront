import { useCallback, useState } from 'react'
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
  const [cooldownMs, setCooldownMs] = useState(30000)
  const [verificationTicket, setVerificationTicket] = useState(null)
  const [linkTicket, setLinkTicket] = useState(null)
  const [googleProfile, setGoogleProfile] = useState({ name: '', email: '' })
  const navigate = useNavigate()
  const setCustomer = useAuthStore((s) => s.setCustomer)

  const finish = useCallback(
    async (customer) => {
      setCustomer(customer)
      await mergeCartAfterLogin()
      navigate(safeReturnPath(returnTo), { replace: true })
    },
    [navigate, returnTo, setCustomer],
  )

  async function handlePhoneSubmit(enteredPhone) {
    const result = await customerAuthService.sendOtp(enteredPhone)
    setPhone(enteredPhone)
    setCooldownMs(result.cooldownMs)
    setStep('otp')
  }

  async function handleOtpVerify(code) {
    const result = await customerAuthService.verifyOtp(phone, code)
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
      if (result.status === 'returning') return finish(result.customer)
      setLinkTicket(result.linkTicket)
      setGoogleProfile({ name: result.suggestedName ?? '', email: result.suggestedEmail ?? '' })
      setStep('google-phone')
    } catch (error) {
      // GoogleButton surfaces its own script-load failures inline; a
      // verification failure (suspended account, invalid token) has no
      // form to show inline, so it goes through the toast instead.
      useToastStore.getState().showToast(error.message)
    }
  }

  async function handleGooglePhoneSubmit(enteredPhone) {
    const result = await customerAuthService.googleCompleteWithOtp(linkTicket, enteredPhone)
    setPhone(enteredPhone)
    setCooldownMs(result.cooldownMs)
    setStep('google-otp')
  }

  async function handleGoogleOtpVerify(code) {
    const result = await customerAuthService.googleVerifyLinkOtp(linkTicket, phone, code, googleProfile.name)
    return finish(result.customer)
  }

  if (step === 'otp') {
    return (
      <OtpStep
        phone={phone}
        resendCooldownMs={cooldownMs}
        onVerify={handleOtpVerify}
        onResend={() => customerAuthService.sendOtp(phone)}
        onChangeNumber={() => setStep('phone')}
      />
    )
  }

  if (step === 'profile') {
    return <ProfileCompleteStep phone={phone} onSubmit={handleProfileSubmit} />
  }

  if (step === 'google-phone') {
    return (
      <PhoneStep
        heading="Verify your mobile number"
        lede="Dripp requires a verified mobile number for every account, even when signing in with Google."
        legal={false}
        onSubmit={handleGooglePhoneSubmit}
      />
    )
  }

  if (step === 'google-otp') {
    return (
      <OtpStep
        phone={phone}
        resendCooldownMs={cooldownMs}
        onVerify={handleGoogleOtpVerify}
        onResend={() => customerAuthService.googleCompleteWithOtp(linkTicket, phone)}
        onChangeNumber={() => setStep('google-phone')}
      />
    )
  }

  const showGoogle = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID) || import.meta.env.DEV

  return (
    <PhoneStep
      heading="Welcome back"
      lede="Log in or create your account to continue."
      icon
      onSubmit={handlePhoneSubmit}
      onGoogle={showGoogle ? <GoogleButton onCredential={handleGoogleCredential} /> : undefined}
    />
  )
}
