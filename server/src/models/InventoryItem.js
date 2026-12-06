import mongoose from 'mongoose';

export const CATEGORIES = ['base', 'sauce', 'cheese', 'veg'];

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    description: String,
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    threshold: { type: Number, required: true, min: 0, default: 20 },
    unit: { type: String, default: 'units' },
    imageUrl: String,
    isActive: { type: Boolean, default: true },
    lastAlertAt: Date,
  },
  { timestamps: true }
);

inventoryItemSchema.index({ category: 1, isActive: 1 });
inventoryItemSchema.index({ stock: 1 });
inventoryItemSchema.index({ name: 1, category: 1 }, { unique: true });

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
