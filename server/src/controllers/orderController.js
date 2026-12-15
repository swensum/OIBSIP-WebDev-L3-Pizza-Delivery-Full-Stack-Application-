import Order from '../models/Order.js'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { getRazorpay, isValidSignature } from '../services/razorpay.js'
import { emitToAdmins } from '../socket.js'
import { buildOrder, deductStock, serializeOrder, serializeAdminOrder } from '../services/orderService.js'

// 1. Price the cart on the server, save the order, create the Razorpay order.
export const createOrder = asyncHandler(async (req, res) => {
  const { mode, customer, items: cart } = req.body
  const razorpay = getRazorpay()

  const { items, pricing } = await buildOrder({ mode, items: cart })

  const order = await Order.create({ user: req.user._id, mode, customer, items, pricing })

  let rzpOrder
  try {
    rzpOrder = await razorpay.orders.create({
      amount: Math.round(pricing.total * 100), // Razorpay wants paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: { orderId: String(order._id) },
    })
  } catch (err) {
    console.error('Razorpay order failed:', err.error?.description || err.message)
    await Order.deleteOne({ _id: order._id })
    throw new ApiError(502, 'Payment service is unavailable. Please try again.')
  }

  order.payment.razorpayOrderId = rzpOrder.id
  await order.save()

  res.status(201).json({
    orderNumber: order.orderNumber,
    pricing,
    razorpay: { keyId: env.razorpay.keyId, orderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency },
  })
})

// 2. Check the payment is real, take the stock, confirm the order.
export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id: rzpOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body

  const order = await Order.findOne({ 'payment.razorpayOrderId': rzpOrderId, user: req.user._id })
  if (!order) throw ApiError.notFound('Order not found')

  // Already confirmed (double click, retry): just answer again
  if (order.payment.status !== 'pending') return res.json({ order: serializeOrder(order) })

  if (!isValidSignature(rzpOrderId, paymentId, signature)) {
    throw ApiError.badRequest('Payment could not be verified')
  }

  // Claim the order so only one request can confirm it
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, 'payment.status': 'pending' },
    { $set: { 'payment.status': 'paid', 'payment.razorpayPaymentId': paymentId, 'payment.paidAt': new Date() } },
    { returnDocument: 'after' },
  )
  if (!claimed) return res.json({ order: serializeOrder(await Order.findById(order._id)) })

  const stockOk = await deductStock(claimed)

  if (!stockOk) {
    // Something sold out while the customer was paying: cancel and refund
    claimed.moveTo('cancelled')
    try {
      await getRazorpay().payments.refund(paymentId, { speed: 'normal' })
      claimed.payment.status = 'refunded'
    } catch (err) {
      console.error('Refund failed, refund manually in the Razorpay dashboard:', paymentId, err.error?.description || err.message)
    }
    await claimed.save()
    throw ApiError.conflict('Some items just sold out. Your order was cancelled and your payment will be refunded.')
  }

  claimed.stockDeducted = true
  claimed.moveTo('received')
  await claimed.save()
  emitToAdmins('order:new', serializeAdminOrder(claimed)) 
  res.json({ order: serializeOrder(claimed) })
})

// 3. The signed-in customer's own orders.
export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    user: req.user._id,
    status: { $nin: ['pending_payment', 'cancelled'] },
  })
    .sort({ createdAt: -1 })
    .limit(50)

  res.json({ orders: orders.map(serializeOrder) })
})