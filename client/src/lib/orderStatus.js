// received -> kitchen -> delivery are the 3 statuses the client asked for.
// "delivered" is the final state, so finished orders move to "Past orders".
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