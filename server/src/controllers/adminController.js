import Ingredient from '../models/Ingredient.js'
import Order, { ORDER_STATUSES } from '../models/Order.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { emitToAdmins, emitToUser } from '../socket.js'
import { serializeAdminOrder, serializeOrder } from '../services/orderService.js'

// ---------- Inventory ----------

export const listIngredients = asyncHandler(async (req, res) => {
  const filter = req.query.type ? { type: String(req.query.type) } : {}
  const ingredients = await Ingredient.find(filter).sort({ type: 1, createdAt: 1, _id: 1 })
  res.json({ ingredients }) // each one includes isLow (stock below its threshold)
})

export const createIngredient = asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.create(req.body)
  res.status(201).json({ ingredient })
})

export const updateIngredient = asyncHandler(async (req, res) => {
  const { stockDelta, ...fields } = req.body
  const filter = { _id: req.params.id }
  const update = {}

  if (Object.keys(fields).length) update.$set = fields
  if (stockDelta) {
    update.$inc = { stock: stockDelta }
    if (stockDelta < 0) filter.stock = { $gte: -stockDelta } // never go below zero
  }

  const ingredient = await Ingredient.findOneAndUpdate(filter, update, { returnDocument: 'after', runValidators: true })
  if (!ingredient) {
    if (await Ingredient.exists({ _id: req.params.id })) throw ApiError.conflict('There is not enough stock to remove that many')
    throw ApiError.notFound('Ingredient not found')
  }

  res.json({ ingredient })
})

// ---------- Orders ----------

export const listOrders = asyncHandler(async (req, res) => {
  // Unpaid orders are not real orders yet, so they stay hidden
  const filter = { status: { $ne: 'pending_payment' } }
  if (ORDER_STATUSES.includes(req.query.status)) filter.status = req.query.status

  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100)
  res.json({ orders: orders.map(serializeAdminOrder) })
})

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber })
  if (!order || order.status === 'pending_payment') throw ApiError.notFound('Order not found')

  try {
    order.moveTo(req.body.status) // only the next step is allowed
  } catch (err) {
    throw ApiError.badRequest(err.message)
  }
  await order.save()

  // Live updates: the customer who owns the order, and every admin screen
  emitToUser(order.user, 'order:updated', serializeOrder(order))
  emitToAdmins('order:updated', serializeAdminOrder(order))

  res.json({ order: serializeAdminOrder(order) })
})