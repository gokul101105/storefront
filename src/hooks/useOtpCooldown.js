import { useEffect, useState } from 'react'
import { clampAppCooldownMs } from '../utils/otpCooldown'

export function useOtpCooldown(initialMs = 0) {
  const [remainingMs, setRemainingMs] = useState(() => clampAppCooldownMs(initialMs))

  useEffect(() => {
    if (remainingMs <= 0) return undefined
    const timer = setTimeout(() => {
      setRemainingMs((ms) => Math.max(0, ms - 1000))
    }, 1000)
    return () => clearTimeout(timer)
  }, [remainingMs])

  return [remainingMs, setRemainingMs]
}
