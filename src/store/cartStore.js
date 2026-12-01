import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // { productId, size, qty }
      couponCode: null,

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

      updateQty: (productId, size, qty) => {
        set({
          items: get().items.map((i) =>
            i.productId === productId && i.size === size ? { ...i, qty } : i,
          ),
        })
      },

      removeItem: (productId, size) => {
        set({
          items: get().items.filter((i) => !(i.productId === productId && i.size === size)),
        })
      },

      applyCoupon: (code) => set({ couponCode: code }),
      removeCoupon: () => set({ couponCode: null }),
      clearCart: () => set({ items: [], couponCode: null }),
    }),
    { name: 'dripp_cart' },
  ),
)
