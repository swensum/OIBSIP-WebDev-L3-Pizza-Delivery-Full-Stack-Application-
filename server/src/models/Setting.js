import mongoose from 'mongoose'

const { Schema } = mongoose

const settingSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true },
    taxPercent: { type: Number, min: [0, 'Tax cannot be negative'], max: [100, 'Tax cannot be more than 100'], default: 5 },
    deliveryFee: { type: Number, min: [0, 'Delivery fee cannot be negative'], default: 40 },
    alertEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
  },
  { timestamps: true, versionKey: false },
)

// Returns the one settings document, creating it with defaults on first use.
settingSchema.statics.get = function () {
  return this.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  )
}

export default mongoose.model('Setting', settingSchema)