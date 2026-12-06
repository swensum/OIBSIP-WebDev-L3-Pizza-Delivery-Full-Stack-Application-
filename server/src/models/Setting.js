import mongoose from 'mongoose';

// Single-document collection holding admin-editable settings.
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    alertEmail: String,
    taxPercent: { type: Number, default: 5 },
    deliveryFee: { type: Number, default: 40 },
    defaultThreshold: { type: Number, default: 20 },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);
