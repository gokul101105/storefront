import { create } from 'zustand'
import { useAuthStore } from './authStore'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

// Requires login (same phone Checkout already requires) — there is no
// guest-local fallback. Layout.jsx calls load()/clear() as the phone
// becomes known/unknown.
export const useWishlistStore = create((set, get) => ({
  productIds: [],

  isWishlisted: (productId) => get().productIds.includes(productId),

  load: () => {
    const phone = useAuthStore.getState().phone
    if (!phone) return
    fetch(`${API_URL}/api/wishlist?phone=${encodeURIComponent(phone)}`, { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : []))
      .then((productIds) => set({ productIds }))
      .catch(() => {})
  },

  clear: () => set({ productIds: [] }),

  toggleWishlist: (productId) => {
    const phone = useAuthStore.getState().phone
    if (!phone) return
    const previous = get().productIds
    const productIds = previous.includes(productId)
      ? previous.filter((id) => id !== productId)
      : [...previous, productId]
    set({ productIds })
    fetch(`${API_URL}/api/wishlist`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, productIds }),
    }).catch(() => {
      set({ productIds: previous })
    })
  },
}))
