import mongoose from 'mongoose';

const pizzaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: String,
    image: String,
    tags: [String],
    sizePrices: {
      S: { type: Number, required: true },
      M: { type: Number, required: true },
      L: { type: Number, required: true },
    },
    // Ingredients used by a ready-made pizza; stock is decremented from these.
    recipe: {
      base: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
      sauce: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
      cheese: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
      veggies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' }],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Pizza = mongoose.model('Pizza', pizzaSchema);
