import { create } from 'zustand'

// received -> kitchen -> delivery are the 3 statuses the client asked for.
// "delivered" is an optional final state so finished orders can move to "Past".
export const STATUS_FLOW = ['received', 'kitchen', 'delivery', 'delivered']

export const STATUS_LABEL = {
  received: 'Order Received',
  kitchen: 'In Kitchen',
  delivery: 'Sent to Delivery',
  delivered: 'Delivered',
}

export function statusMessage(status, mode) {
  switch (status) {
    case 'received':
      return 'We have your order and are getting started.'
    case 'kitchen':
      return 'Your pizza is being made fresh in the oven.'
    case 'delivery':
      return mode === 'pickup' ? 'Ready for pickup at the Forno counter.' : 'On its way. It will be at your door soon.'
    default:
      return 'All done. Enjoy your meal!'
  }
}

const minutesAgo = (m) => new Date(Date.now() - m * 60000).toISOString()

// Demo data. Replaced by GET /api/v1/orders/mine and socket events later.
const seed = [
  {
    id: 'FRN-10421',
    createdAt: minutesAgo(14),
    status: 'kitchen',
    mode: 'delivery',
    total: 996,
    items: [
      { name: 'Margherita', size: 'M', qty: 2, unitPrice: 299 },
      {
        name: 'Custom pizza',
        size: 'Custom',
        qty: 1,
        unitPrice: 312,
        details: 'Classic Hand-Tossed · Tomato Basil · Mozzarella · Mushroom',
      },
    ],
  },
  {
    id: 'FRN-10388',
    createdAt: minutesAgo(60 * 26),
    status: 'delivered',
    mode: 'delivery',
    total: 529,
    items: [{ name: 'Paneer Tikka', size: 'M', qty: 1, unitPrice: 359 }],
  },
]

export const useOrderStore = create((set, get) => ({
  orders: seed,

  // Called after payment succeeds (wired to Checkout below).
  placeOrder: (data) => {
    const order = {
      id: `FRN-${String(Date.now()).slice(-5)}`,
      createdAt: new Date().toISOString(),
      status: 'received',
      mode: data.mode,
      total: data.total,
      items: data.items.map(({ name, size, qty, unitPrice, details }) => ({ name, size, qty, unitPrice, details })),
    }
    set({ orders: [order, ...get().orders] })
    return order
  },

  // DEMO ONLY: pretend the admin changed the status. Delete when sockets are added.
  advance: (id) =>
    set({
      orders: get().orders.map((o) => {
        const i = STATUS_FLOW.indexOf(o.status)
        return o.id === id && i < STATUS_FLOW.length - 1 ? { ...o, status: STATUS_FLOW[i + 1] } : o
      }),
    }),
}))