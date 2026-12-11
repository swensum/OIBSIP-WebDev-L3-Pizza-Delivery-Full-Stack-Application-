import mongoose from 'mongoose'

const { Schema } = mongoose

export const PIZZA_TAGS = ['veg', 'spicy', 'bestseller']

const price = { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] }

const pizzaSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Name is too long'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug can only have lowercase letters, numbers and dashes'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [200, 'Description is too long'],
    },
    tags: {
      type: [{ type: String, enum: { values: PIZZA_TAGS, message: 'Tag must be veg, spicy or bestseller' } }],
      default: [],
    },
    prices: { S: price, M: price, L: price },
    image: { type: String, trim: true, default: null },

    // Which ingredients one pizza uses (stock is reduced from these when ordered)
    recipe: {
      base: { type: Schema.Types.ObjectId, ref: 'Ingredient', required: [true, 'Recipe needs a base'] },
      sauce: { type: Schema.Types.ObjectId, ref: 'Ingredient', required: [true, 'Recipe needs a sauce'] },
      cheese: { type: Schema.Types.ObjectId, ref: 'Ingredient', required: [true, 'Recipe needs a cheese'] },
      veggies: [{ type: Schema.Types.ObjectId, ref: 'Ingredient' }],
    },

    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

export default mongoose.model('Pizza', pizzaSchema)