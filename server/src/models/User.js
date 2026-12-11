import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

const { Schema } = mongoose

// One-way hash for email/reset/refresh tokens (the raw token only exists in the email or cookie).
export const hashToken = (value) => crypto.createHash('sha256').update(value).digest('hex')

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name is too long'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never returned by queries unless asked with .select('+password')
    },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },

    isVerified: { type: Boolean, default: false },
    verifyTokenHash: { type: String, select: false },
    verifyTokenExpires: { type: Date, select: false },

    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },

    refreshTokenHash: { type: String, select: false },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: {
      // Strip private fields whenever a user is sent as JSON
      transform(doc, ret) {
        delete ret.password
        delete ret.verifyTokenHash
        delete ret.verifyTokenExpires
        delete ret.resetTokenHash
        delete ret.resetTokenExpires
        delete ret.refreshTokenHash
        delete ret.__v
        return ret
      },
    },
  },
)

// Hash the password automatically whenever it is new or changed.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
})

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password)
}

// Returns the RAW token (for the email link). Only its hash is stored.
userSchema.methods.createVerifyToken = function () {
  const raw = crypto.randomBytes(32).toString('hex')
  this.verifyTokenHash = hashToken(raw)
  this.verifyTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  return raw
}

userSchema.methods.createResetToken = function () {
  const raw = crypto.randomBytes(32).toString('hex')
  this.resetTokenHash = hashToken(raw)
  this.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
  return raw
}

export default mongoose.model('User', userSchema)