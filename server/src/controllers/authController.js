import User, { hashToken } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/email.js'
import {
  clearRefreshCookie,
  readRefreshCookie,
  setRefreshCookie,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js'

// Creates a session: access token in the response, refresh token in an httpOnly cookie.
async function startSession(res, user) {
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)
  await User.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(refreshToken) })
  setRefreshCookie(res, refreshToken)
  return accessToken
}

// ---------- Register + email verification ----------

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists')

  const user = new User({ name, email, password }) // role is always "user" here
  const token = user.createVerifyToken()
  await user.save()

  // The account exists even if the email fails; the user can press "Resend".
  let emailSent = true
  try {
    await sendVerificationEmail(user, token)
  } catch (err) {
    emailSent = false
    console.error('Verification email failed:', err.message)
  }

  res.status(201).json({ message: 'Account created. Please verify your email.', emailSent })
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    verifyTokenHash: hashToken(req.body.token),
    verifyTokenExpires: { $gt: new Date() },
  }).select('+verifyTokenHash +verifyTokenExpires')

  if (!user) throw ApiError.badRequest('This verification link is invalid or has expired')

  user.isVerified = true
  user.verifyTokenHash = undefined
  user.verifyTokenExpires = undefined
  await user.save({ validateModifiedOnly: true })

  res.json({ message: 'Email verified. You can sign in now.' })
})

// Always answers the same, so nobody can use it to find out which emails have accounts.
export const resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email })

  if (user && !user.isVerified) {
    const token = user.createVerifyToken()
    await user.save({ validateModifiedOnly: true })
    try {
      await sendVerificationEmail(user, token)
    } catch (err) {
      console.error('Verification email failed:', err.message)
    }
  }

  res.json({ message: 'If that account needs verifying, a new email is on its way.' })
})

// ---------- Login ----------

// roleRequired: 'user' for /auth/login, 'admin' for /auth/admin/login
const makeLogin = (roleRequired) =>
  asyncHandler(async (req, res) => {
    const { email, password } = req.body

    const user = await User.findOne({ email }).select('+password')
    const valid = user && user.role === roleRequired && (await user.comparePassword(password))
    if (!valid) throw ApiError.unauthorized('Invalid email or password') // same message for every failure

    if (!user.isVerified) {
      throw Object.assign(new ApiError(403, 'Please verify your email before signing in'), { details: { code: 'EMAIL_NOT_VERIFIED' } })
    }

    const accessToken = await startSession(res, user)
    res.json({ accessToken, user })
  })

export const login = makeLogin('user')
export const adminLogin = makeLogin('admin')

// ---------- Session ----------

export const refresh = asyncHandler(async (req, res) => {
  const token = readRefreshCookie(req)
  if (!token) throw ApiError.unauthorized()

  let payload
  try {
    payload = verifyRefreshToken(token)
  } catch {
    clearRefreshCookie(res)
    throw ApiError.unauthorized('Session expired. Please sign in again.')
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash')
  if (!user || user.refreshTokenHash !== hashToken(token)) {
    clearRefreshCookie(res)
    throw ApiError.unauthorized('Session expired. Please sign in again.')
  }

  // Rotate: every refresh issues a brand new refresh token
  const accessToken = await startSession(res, user)
  res.json({ accessToken, user })
})

export const logout = asyncHandler(async (req, res) => {
  const token = readRefreshCookie(req)
  if (token) {
    await User.updateOne({ refreshTokenHash: hashToken(token) }, { $unset: { refreshTokenHash: 1 } })
  }
  clearRefreshCookie(res)
  res.json({ message: 'Signed out' })
})

export const me = (req, res) => {
  res.json({ user: req.user })
}

// ---------- Forgot / reset password ----------

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email })

  if (user) {
    const token = user.createResetToken()
    await user.save({ validateModifiedOnly: true })
    try {
      await sendPasswordResetEmail(user, token)
    } catch (err) {
      console.error('Reset email failed:', err.message)
    }
  }

  res.json({ message: 'If an account exists for that email, a reset link is on its way.' })
})

export const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    resetTokenHash: hashToken(req.params.token),
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires')

  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired')

  user.password = req.body.password // hashed automatically on save
  user.resetTokenHash = undefined
  user.resetTokenExpires = undefined
  user.refreshTokenHash = undefined // signs the user out everywhere
  user.isVerified = true // they proved they own this inbox
  await user.save({ validateModifiedOnly: true })

  res.json({ message: 'Password updated. Please sign in.' })
})
export const checkResetToken = asyncHandler(async (req, res) => {
  const valid = await User.exists({
    resetTokenHash: hashToken(req.params.token),
    resetTokenExpires: { $gt: new Date() },
  })
  if (!valid) throw ApiError.badRequest('This reset link is invalid or has expired')
  res.json({ valid: true })
})
export const updateMe = asyncHandler(async (req, res) => {
  req.user.name = req.body.name
  await req.user.save({ validateModifiedOnly: true })
  res.json({ user: req.user })
})
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body

  const user = await User.findById(req.user._id).select('+password')
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Your current password is incorrect', { currentPassword: 'Your current password is incorrect' })
  }
  if (currentPassword === newPassword) {
    throw ApiError.badRequest('Choose a different password', {
      newPassword: 'The new password must be different from the current one',
    })
  }

  user.password = newPassword // hashed automatically on save
  await user.save({ validateModifiedOnly: true })

  // Start a fresh session here. The old refresh token stops working, so other devices are signed out.
  const accessToken = await startSession(res, user)
  res.json({ accessToken, user, message: 'Password updated' })
})