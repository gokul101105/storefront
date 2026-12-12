import { create } from 'zustand'
import { useAuthStore } from './authStore'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

// Requires login, same as wishlistStore.js — addRecentlyViewed silently
// no-ops for guests so ProductDetail.jsx's call site needs no change.
export const useRecentlyViewedStore = create((set) => ({
  productIds: [],

  load: () => {
    const phone = useAuthStore.getState().phone
    if (!phone) return
    fetch(`${API_URL}/api/recently-viewed?phone=${encodeURIComponent(phone)}`, { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : []))
      .then((productIds) => set({ productIds }))
      .catch(() => {})
  },

  clear: () => set({ productIds: [] }),

  addRecentlyViewed: (productId) => {
    const phone = useAuthStore.getState().phone
    if (!phone) return
    fetch(`${API_URL}/api/recently-viewed`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, productId }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((productIds) => {
        if (productIds) set({ productIds })
      })
      .catch(() => {})
  },
}))
