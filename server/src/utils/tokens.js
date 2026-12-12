import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const COOKIE_NAME = 'forno_refresh'

export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwt.accessSecret, { expiresIn: env.jwt.accessExpires })

// jwtid makes every refresh token unique, even if two are issued in the same second
export const signRefreshToken = (user) =>
  jwt.sign({ sub: user.id }, env.jwt.refreshSecret, {
    expiresIn: `${env.jwt.refreshExpiresDays}d`,
    jwtid: crypto.randomUUID(),
  })

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.refreshSecret)

const cookieOptions = {
  httpOnly: true, // JavaScript cannot read it
  secure: env.isProd, // HTTPS only in production
  sameSite: 'lax',
  path: '/api/v1/auth', // only sent to auth routes
}

export const setRefreshCookie = (res, token) =>
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: env.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000 })

export const clearRefreshCookie = (res) => res.clearCookie(COOKIE_NAME, cookieOptions)

export const readRefreshCookie = (req) => req.cookies?.[COOKIE_NAME]