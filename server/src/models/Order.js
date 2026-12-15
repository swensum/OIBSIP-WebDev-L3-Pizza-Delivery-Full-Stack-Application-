import crypto from 'crypto'
import mongoose from 'mongoose'

const { Schema } = mongoose

export const ORDER_STATUSES = ['pending_payment', 'received', 'kitchen', 'delivery', 'delivered', 'cancelled']

// Which status each status may move to. Anything else is rejected.
export const NEXT_STATUS = {
  pending_payment: ['received', 'cancelled'],
  received: ['kitchen', 'cancelled'],
  kitchen: ['delivery', 'cancelled'],
  delivery: ['delivered'],
  delivered: [],
  cancelled: [],
}

const money = { type: Number, required: true, min: [0, 'Amount cannot be negative'], default: 0 }

const itemSchema = new Schema(
  {
    kind: { type: String, enum: ['house', 'custom'], required: true },
    pizza: { type: Schema.Types.ObjectId, ref: 'Pizza' }, // only for house pizzas
    name: { type: String, required: true, trim: true },
    size: { type: String, enum: ['S', 'M', 'L', 'Custom'], required: true },
    qty: { type: Number, required: true, min: [1, 'Quantity must be at least 1'], max: [20, 'Maximum 20 per item'] },
    unitPrice: { type: Number, required: true, min: 0 },
    details: { type: String, trim: true }, // recipe text for custom pizzas
    // Ingredients ONE pizza uses. Stock is reduced by (qty x each of these).
    ingredients: [{ type: Schema.Types.ObjectId, ref: 'Ingredient' }],
  },
  { _id: false },
)

const orderSchema = new Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    mode: { type: String, enum: ['delivery', 'pickup'], required: true },
    customer: {
      name: { type: String, required: [true, 'Name is required'], trim: true },
      phone: { type: String, required: [true, 'Phone is required'], match: [/^\d{10}$/, 'Phone must be 10 digits'] },
      address: { type: String, trim: true }, // required for delivery (checked in the order API)
      notes: { type: String, trim: true, maxlength: 200 },
    },

    items: {
      type: [itemSchema],
      validate: [(v) => v.length > 0, 'An order needs at least one item'],
    },

    pricing: {
      subtotal: money,
      taxPercent: money,
      tax: money,
      deliveryFee: money,
      discount: money,
      total: money,
    },

    payment: {
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      razorpayOrderId: { type: String, index: true },
      razorpayPaymentId: { type: String },
      paidAt: { type: Date },
    },

    status: { type: String, enum: ORDER_STATUSES, default: 'pending_payment', index: true },
    statusHistory: [
      {
        _id: false,
        status: { type: String, enum: ORDER_STATUSES },
        at: { type: Date, default: Date.now },
      },
    ],

    stockDeducted: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
)

orderSchema.index({ createdAt: -1 })

// Give every new order a friendly number and its first history entry.
orderSchema.pre('validate', function () {
  if (!this.orderNumber) {
    this.orderNumber = `FRN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
  }
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: this.status })
  }
})

// Moves to the next status, but only if the rules allow it. Call .save() afterwards.
orderSchema.methods.moveTo = function (next) {
  const allowed = NEXT_STATUS[this.status] || []
  if (!allowed.includes(next)) {
    throw new Error(`Cannot move an order from "${this.status}" to "${next}"`)
  }
  this.status = next
  this.statusHistory.push({ status: next })
}

export default mongoose.model('Order', orderSchema)