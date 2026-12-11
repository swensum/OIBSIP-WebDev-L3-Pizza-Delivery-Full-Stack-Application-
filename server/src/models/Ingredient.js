import mongoose from 'mongoose'

const { Schema } = mongoose

export const INGREDIENT_TYPES = ['base', 'sauce', 'cheese', 'veggie']

const ingredientSchema = new Schema(
  {
    type: {
      type: String,
      enum: { values: INGREDIENT_TYPES, message: 'Type must be base, sauce, cheese or veggie' },
      required: [true, 'Type is required'],
      index: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug can only have lowercase letters, numbers and dashes'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name is too long'],
    },
    emoji: { type: String, trim: true, default: '🍕' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },

   stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0 },
    threshold: { type: Number, min: [0, 'Threshold cannot be negative'], default: 20 },

    isActive: { type: Boolean, default: true },
    lastAlertAt: { type: Date },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// True when stock has fallen below the admin's threshold.
ingredientSchema.virtual('isLow').get(function () {
  return this.stock < this.threshold
})

export default mongoose.model('Ingredient', ingredientSchema)