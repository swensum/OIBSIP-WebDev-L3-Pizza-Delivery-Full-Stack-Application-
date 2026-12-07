import { create } from 'zustand'

// These mirror the server defaults (Setting model). The server recomputes
// every price at checkout, so these numbers are only for display.
export const TAX_PERCENT = 5
export const DELIVERY_FEE = 40

const lineKey = (pizzaId, size) => `${pizzaId}:${size}`

// Pure function so any component can compute totals from items + mode.
export function computeTotals(items, mode) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0)
  const tax = Math.round((subtotal * TAX_PERCENT) / 100)
  const delivery = items.length > 0 && mode === 'delivery' ? DELIVERY_FEE : 0
  const discount = 0 // coupons come in a later phase
  return { subtotal, tax, delivery, discount, total: subtotal + tax + delivery - discount }
}

export const useCartStore = create((set, get) => ({
  items: [], // { key, pizzaId, name, size, unitPrice, qty, image }
  mode: 'delivery', // 'delivery' or 'pickup'
  isOpen: false, // cart drawer

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),

  addItem: (pizza, size = 'M') =>
    set((state) => {
      const key = lineKey(pizza.id, size)
      const existing = state.items.find((i) => i.key === key)
      if (existing) {
        return {
          items: state.items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i)),
        }
      }
      return {
        items: [
          ...state.items,
          {
            key,
            pizzaId: pizza.id,
            name: pizza.name,
            size,
            unitPrice: pizza.prices[size],
            qty: 1,
            image: pizza.image,
          },
        ],
      }
    }),
 addCustom: (custom) =>
    set((state) => {
      const key = `custom:${custom.signature}`
      const existing = state.items.find((i) => i.key === key)
      if (existing) {
        return { items: state.items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i)) }
      }
      return {
        items: [
          ...state.items,
          {
            key,
            pizzaId: 'custom',
            name: 'Custom pizza',
            size: 'Custom',
            unitPrice: custom.unitPrice,
            qty: 1,
            image: null,
            details: custom.details, // text shown in the cart
            config: custom.config, // ids, sent to the server at checkout
          },
        ],
      }
    }),
  // Changes quantity by +1 or -1. Reaching 0 removes the line.
  changeQty: (key, delta) =>
    set((state) => ({
      items: state.items
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    })),

  removeItem: (key) => set((state) => ({ items: state.items.filter((i) => i.key !== key) })),

  setMode: (mode) => set({ mode }),

  clear: () => set({ items: [] }),

  totals: () => computeTotals(get().items, get().mode),

  count: () => get().items.reduce((sum, i) => sum + i.qty, 0),
}))