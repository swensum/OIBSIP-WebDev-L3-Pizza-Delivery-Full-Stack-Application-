import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import User from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// Requires a valid "Authorization: Bearer <accessToken>" header.
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) throw ApiError.unauthorized()

  let payload
  try {
    payload = jwt.verify(token, env.jwt.accessSecret)
  } catch {
    throw ApiError.unauthorized('Session expired. Please sign in again.')
  }

  const user = await User.findById(payload.sub)
  if (!user) throw ApiError.unauthorized()

  req.user = user
  next()
})

// Use after protect: restrictTo('admin')
export const restrictTo =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user.role) ? next() : next(ApiError.forbidden())