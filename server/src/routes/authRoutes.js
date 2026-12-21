import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import * as auth from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { emailSchema, loginSchema, registerSchema, resetSchema, tokenSchema, updateProfileSchema, changePasswordSchema } from '../validators/auth.js'

const router = Router()

// Stricter limit for routes people could brute-force or spam
const strict = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
})

router.post('/register', strict, validate(registerSchema), auth.register)
router.post('/verify-email', validate(tokenSchema), auth.verifyEmail)
router.post('/resend-verification', strict, validate(emailSchema), auth.resendVerification)

router.post('/login', strict, validate(loginSchema), auth.login)
router.post('/admin/login', strict, validate(loginSchema), auth.adminLogin)
router.post('/refresh', auth.refresh)
router.post('/logout', auth.logout)
router.get('/me', protect, auth.me)
router.patch('/me', protect, validate(updateProfileSchema), auth.updateMe)
router.post('/change-password', protect, strict, validate(changePasswordSchema), auth.changePassword)
router.post('/forgot-password', strict, validate(emailSchema), auth.forgotPassword)
router.get('/reset-password/:token', auth.checkResetToken)
router.post('/reset-password/:token', strict, validate(resetSchema), auth.resetPassword)

export default router