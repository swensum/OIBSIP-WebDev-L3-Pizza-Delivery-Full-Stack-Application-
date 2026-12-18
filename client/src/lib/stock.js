export const TYPE_LABEL = { base: 'Pizza base', sauce: 'Sauce', cheese: 'Cheese', veggie: 'Vegetable' }

// out = none left, low = below the minimum the admin set, ok = fine
export function stockState(item) {
  if (item.stock === 0) return 'out'
  if (item.stock < item.threshold) return 'low'
  return 'ok'
}