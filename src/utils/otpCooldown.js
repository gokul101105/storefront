import { MAX_APP_COOLDOWN_MS } from '../services/msg91Widget.js'

export function clampAppCooldownMs(ms) {
  const parsed = Number(ms)
  if (!Number.isFinite(parsed) || parsed <= 0) return 0
  return Math.min(parsed, MAX_APP_COOLDOWN_MS)
}

export function formatCooldownMessage(remainingMs) {
  const seconds = Math.ceil(Math.max(0, Number(remainingMs) || 0) / 1000)
  if (seconds <= 0) return ''
  return `Please wait ${seconds} ${seconds === 1 ? 'second' : 'seconds'} before trying again.`
}

export function classifyOtpCooldownError(err) {
  if (err?.isProviderBlock || err?.code === 'OTP_PROVIDER_BLOCKED') {
    return { nextCooldownMs: 0, errorMessage: err.message }
  }
  if (typeof err?.retryAfterMs === 'number' && err.retryAfterMs > 0) {
    return { nextCooldownMs: clampAppCooldownMs(err.retryAfterMs), errorMessage: null }
  }
  return { nextCooldownMs: null, errorMessage: err?.message || 'Something went wrong. Please try again.' }
}
