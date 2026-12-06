import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'pending_payment',
  'received',
  'in_kitchen',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'payment_failed',
];

// Ingredient snapshot: name and price are copied at purchase time so later edits never change history.
const ingredientSnap = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
    name: String,
    price: Number,
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['custom', 'menu'], required: true },
    pizza: { type: mongoose.Schema.Types.ObjectId, ref: 'Pizza' },
    name: String,
    size: { type: String, enum: ['S', 'M', 'L'], default: 'M' },
    base: ingredientSnap,
    sauce: ingredientSnap,
    cheese: ingredientSnap,
    veggies: [ingredientSnap],
    qty: { type: Number, min: 1, default: 1 },
    unitPrice: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    amounts: {
      subtotal: Number,
      tax: Number,
      delivery: Number,
      discount: { type: Number, default: 0 },
      total: Number,
    },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending_payment' },
    statusHistory: [
      {
        status: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
    address: { line1: String, line2: String, city: String, pincode: String, phone: String },
    notes: String,
    payment: {
      razorpayOrderId: String,
      paymentId: String,
      signature: String,
      status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
    },
    stockDeducted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);
