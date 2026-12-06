import Razorpay from 'razorpay';
import { env } from './env.js';

let instance;

/** Lazily create the Razorpay client so the server can boot before keys are added. */
export function getRazorpay() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw new Error('Razorpay keys are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
  }
  if (!instance) {
    instance = new Razorpay({ key_id: env.razorpay.keyId, key_secret: env.razorpay.keySecret });
  }
  return instance;
}
