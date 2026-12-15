import crypto from 'crypto'
import Razorpay from 'razorpay'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

let client

export function getRazorpay() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw new ApiError(503, 'Payments are not configured yet')
  }
  client ??= new Razorpay({ key_id: env.razorpay.keyId, key_secret: env.razorpay.keySecret })
  return client
}

// Razorpay signs "orderId|paymentId" with your secret. Only a real payment has a matching signature.
export function isValidSignature(orderId, paymentId, signature) {
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(String(signature))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}