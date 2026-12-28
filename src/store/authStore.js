import { create } from 'zustand'
import * as customerAuthService from '../services/customerAuthService.js'

// Real session now lives in an httpOnly cookie set by the backend — this
// store is just a UI cache of the profile, refetched via GET /me on load.
// Nothing sensitive (no token) is ever kept here, so no zustand `persist`.
//
// `phone`/`isLoggedIn` are kept as derived convenience fields alongside
// `customer` because many existing components (Header, Cart, Checkout,
// AccountOrders, wishlistStore, recentlyViewedStore, ...) already read
// them directly — recomputing them here means none of those call sites
// need to change.
const STALE_LOCAL_AUTH_KEY = 'dripp_auth'

function deriveFields(customer) {
  return { customer, phone: customer?.phone ?? null, isLoggedIn: Boolean(customer) }
}

export const useAuthStore = create((set, get) => ({
  customer: null,
  phone: null,
  isLoggedIn: false,
  status: 'idle', // 'idle' | 'loading' | 'ready'

  setCustomer: (customer) => set({ ...deriveFields(customer), status: 'ready' }),
  clearCustomer: () => set(deriveFields(null)),

  init: async () => {
    if (get().status !== 'idle') return
    set({ status: 'loading' })
    try {
      window.localStorage?.removeItem(STALE_LOCAL_AUTH_KEY)
    } catch {
      // Storage can be unavailable (private mode, blocked) — restoring the
      // session below still works without this cleanup.
    }
    try {
      const { customer } = await customerAuthService.me()
      set({ ...deriveFields(customer), status: 'ready' })
    } catch {
      if (get().customer) {
        set({ status: 'ready' })
      } else {
        set({ ...deriveFields(null), status: 'ready' })
      }
    }
  },

  logout: async () => {
    try {
      await customerAuthService.logout()
    } catch {
      // Clear the local session view regardless — a failed network call
      // shouldn't trap the customer in a "signed in" UI they can't use.
    }
    set(deriveFields(null))
  },
}))
