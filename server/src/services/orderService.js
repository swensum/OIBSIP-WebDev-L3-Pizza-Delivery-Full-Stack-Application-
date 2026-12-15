import Ingredient from '../models/Ingredient.js'
import Pizza from '../models/Pizza.js'
import Setting from '../models/Setting.js'
import { ApiError } from '../utils/ApiError.js'

// Turns the cart (ids + quantities only) into priced order items, using database prices.
export async function buildOrder(input) {
  const settings = await Setting.get()

  // Load every pizza and ingredient the cart mentions
  const pizzaSlugs = [...new Set(input.items.filter((i) => i.kind === 'house').map((i) => i.pizza))]
  const pizzas = await Pizza.find({ slug: { $in: pizzaSlugs }, isActive: true })
  const pizzaBySlug = new Map(pizzas.map((p) => [p.slug, p]))

  const customSlugs = new Set()
  for (const item of input.items) {
    if (item.kind !== 'custom') continue
    const { base, sauce, cheese, veggies } = item.config
    ;[base, sauce, cheese, ...veggies].forEach((s) => customSlugs.add(s))
  }
  const ingredients = await Ingredient.find({ slug: { $in: [...customSlugs] }, isActive: true })
  const ingredientBySlug = new Map(ingredients.map((i) => [i.slug, i]))

  const pick = (slug, type) => {
    const ing = ingredientBySlug.get(slug)
    if (!ing || ing.type !== type) throw ApiError.badRequest('One of the ingredients you picked is not available')
    return ing
  }

  const items = input.items.map((item) => {
    if (item.kind === 'house') {
      const pizza = pizzaBySlug.get(item.pizza)
      if (!pizza) throw ApiError.badRequest('One of the pizzas in your cart is no longer on the menu')
      const { base, sauce, cheese, veggies } = pizza.recipe
      return {
        kind: 'house',
        pizza: pizza._id,
        name: pizza.name,
        size: item.size,
        qty: item.qty,
        unitPrice: pizza.prices[item.size],
        ingredients: [base, sauce, cheese, ...veggies],
      }
    }

    const base = pick(item.config.base, 'base')
    const sauce = pick(item.config.sauce, 'sauce')
    const cheese = pick(item.config.cheese, 'cheese')
    const veggies = [...new Set(item.config.veggies)].map((s) => pick(s, 'veggie'))
    const parts = [base, sauce, cheese, ...veggies]
    return {
      kind: 'custom',
      name: 'Custom pizza',
      size: 'Custom',
      qty: item.qty,
      unitPrice: parts.reduce((sum, p) => sum + p.price, 0),
      details: parts.map((p) => p.name).join(' · '),
      ingredients: parts.map((p) => p._id),
    }
  })

  // Is there enough stock for everything in this order?
  const needs = needsOf(items)
  const stocked = await Ingredient.find({ _id: { $in: [...needs.keys()] } }).select('name stock isActive')
  for (const ing of stocked) {
    if (!ing.isActive || ing.stock < needs.get(String(ing._id))) {
      throw ApiError.conflict(`Sorry, ${ing.name} is out of stock right now`)
    }
  }

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0)
  const tax = Math.round((subtotal * settings.taxPercent) / 100)
  const deliveryFee = input.mode === 'delivery' ? settings.deliveryFee : 0
  const discount = 0
  const pricing = {
    subtotal,
    taxPercent: settings.taxPercent,
    tax,
    deliveryFee,
    discount,
    total: subtotal + tax + deliveryFee - discount,
  }

  return { items, pricing }
}

// How many units of each ingredient an order needs (one unit per pizza, per ingredient).
function needsOf(items) {
  const needs = new Map()
  for (const item of items) {
    for (const id of item.ingredients) {
      needs.set(String(id), (needs.get(String(id)) || 0) + item.qty)
    }
  }
  return needs
}

// Subtracts stock. Each ingredient is one atomic update ("only if enough is left"),
// so two customers can never take the last unit at the same time.
// If anything is short, everything already taken is put back and false is returned.
export async function deductStock(order) {
  const done = []
  for (const [id, qty] of needsOf(order.items)) {
    const res = await Ingredient.updateOne({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } })
    if (res.modifiedCount !== 1) {
      for (const [doneId, doneQty] of done) {
        await Ingredient.updateOne({ _id: doneId }, { $inc: { stock: doneQty } })
      }
      return false
    }
    done.push([id, qty])
  }
  return true
}

// The shape the frontend uses (same as the mock data in orderStore.js).
export function serializeOrder(order) {
  return {
    id: order.orderNumber,
    status: order.status,
    mode: order.mode,
    total: order.pricing.total,
    createdAt: order.createdAt,
    items: order.items.map((i) => ({
      name: i.name,
      size: i.size,
      qty: i.qty,
      unitPrice: i.unitPrice,
      details: i.details,
    })),
  }
}
// What the admin panel needs: customer details, payment, pricing and history as well.
export function serializeAdminOrder(order) {
  return {
    ...serializeOrder(order),
    customer: {
      name: order.customer.name,
      phone: order.customer.phone,
      address: order.customer.address,
      notes: order.customer.notes,
    },
    payment: { status: order.payment.status, paidAt: order.payment.paidAt },
    pricing: {
      subtotal: order.pricing.subtotal,
      tax: order.pricing.tax,
      deliveryFee: order.pricing.deliveryFee,
      discount: order.pricing.discount,
      total: order.pricing.total,
    },
    history: order.statusHistory.map((h) => ({ status: h.status, at: h.at })),
  }
}