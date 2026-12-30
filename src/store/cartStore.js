import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // regular: { productId, size, qty }; custom: { kind, customRequestId, size, qty, ... }
      couponCode: null,
      coupon: null,

      addItem: (productId, size, qty = 1) => {
        const items = [...get().items]
        const index = items.findIndex((i) => i.productId === productId && i.size === size)
        if (index >= 0) {
          items[index] = { ...items[index], qty: items[index].qty + qty }
        } else {
          items.push({ productId, size, qty })
        }
        set({ items })
      },

      addCustomItem: (item) => set({ items: [...get().items, { ...item, kind: 'custom' }] }),

      updateQty: (productId, size, qty) => {
        set({
          items: get().items.map((i) =>
            (i.kind === 'custom'
              ? i.customRequestId === productId && i.size === size
              : i.productId === productId && i.size === size) ? { ...i, qty } : i,
          ),
        })
      },

      removeItem: (productId, size) => {
        set({
          items: get().items.filter((i) => !((i.kind === 'custom'
            ? i.customRequestId === productId
            : i.productId === productId) && i.size === size)),
        })
      },

      applyCoupon: (code, coupon) => set({ couponCode: code, coupon }),
      removeCoupon: () => set({ couponCode: null, coupon: null }),
      clearCart: () => set({ items: [], couponCode: null }),
    }),
    { name: 'dripp_cart' },
  ),
)
