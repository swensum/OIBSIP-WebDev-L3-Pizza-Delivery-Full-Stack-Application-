import { z } from 'zod'

const email = z.string().trim().toLowerCase().email('Enter a valid email address')

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password needs a letter')
  .regex(/\d/, 'Password needs a number')

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(60, 'Name is too long'),
  email,
  password,
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})

export const emailSchema = z.object({ email })

export const tokenSchema = z.object({ token: z.string().min(10, 'Invalid link') })

export const resetSchema = z.object({ password })
export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(60, 'Name is too long'),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: password,
})