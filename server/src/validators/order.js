import { z } from 'zod'

const qty = z.number().int().min(1, 'Quantity must be at least 1').max(20, 'Maximum 20 per item')

const houseItem = z.object({
  kind: z.literal('house'),
  pizza: z.string().min(1), // slug, e.g. "margherita"
  size: z.enum(['S', 'M', 'L']),
  qty,
})

const customItem = z.object({
  kind: z.literal('custom'),
  config: z.object({
    base: z.string().min(1),
    sauce: z.string().min(1),
    cheese: z.string().min(1),
    veggies: z.array(z.string().min(1)).max(12),
  }),
  qty,
})

export const createOrderSchema = z
  .object({
    mode: z.enum(['delivery', 'pickup']),
    customer: z.object({
      name: z.string().trim().min(2, 'Please enter your name').max(60),
      phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
      address: z.string().trim().max(300).optional().default(''),
      notes: z.string().trim().max(200).optional().default(''),
    }),
    items: z.array(z.discriminatedUnion('kind', [houseItem, customItem])).min(1, 'Your cart is empty').max(20),
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'delivery' && data.customer.address.length < 8) {
      ctx.addIssue({ code: 'custom', path: ['customer', 'address'], message: 'Please enter a full delivery address' })
    }
  })

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
})