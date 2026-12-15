import { z } from 'zod'
import { INGREDIENT_TYPES } from '../models/Ingredient.js'

const count = z.number().int().min(0, 'Cannot be negative').max(100000)

export const createIngredientSchema = z.object({
  type: z.enum(INGREDIENT_TYPES),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug can only have lowercase letters, numbers and dashes'),
  name: z.string().trim().min(1, 'Name is required').max(60),
  emoji: z.string().trim().max(8).optional(),
  price: z.number().min(0, 'Price cannot be negative').max(100000),
  stock: count.default(0),
  threshold: count.default(20),
})

// stock = set an exact number. stockDelta = add or remove (+50 / -5), safe while orders are coming in.
export const updateIngredientSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
    emoji: z.string().trim().max(8).optional(),
    price: z.number().min(0).max(100000).optional(),
    stock: count.optional(),
    threshold: count.optional(),
    isActive: z.boolean().optional(),
    stockDelta: z.number().int().min(-100000).max(100000).optional(),
  })
  .refine((d) => Object.values(d).some((v) => v !== undefined), { message: 'Nothing to update' })
  .refine((d) => !(d.stock !== undefined && d.stockDelta !== undefined), {
    message: 'Send either stock or stockDelta, not both',
  })

// "received" is set by the payment, so the admin only moves orders forward from there.
export const orderStatusSchema = z.object({
  status: z.enum(['kitchen', 'delivery', 'delivered']),
})