import { create } from 'zustand'

export const useToastStore = create((set) => ({
  message: null,
  showToast: (message) => {
    set({ message })
    setTimeout(() => set((s) => (s.message === message ? { message: null } : s)), 2500)
  },
}))
