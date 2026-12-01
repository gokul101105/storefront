import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const TEST_OTP = '123456'

export const useAuthStore = create(
  persist(
    (set) => ({
      phone: null,
      isLoggedIn: false,

      requestOtp: (phone) => {
        set({ phone })
        return true
      },

      verifyOtp: (otp) => {
        if (otp === TEST_OTP) {
          set({ isLoggedIn: true })
          return true
        }
        return false
      },

      logout: () => set({ phone: null, isLoggedIn: false }),
    }),
    { name: 'dripp_auth' },
  ),
)
