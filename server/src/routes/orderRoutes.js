import { Router } from 'express'
import { createOrder, myOrders, verifyPayment } from '../controllers/orderController.js'
import { protect, restrictTo } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { createOrderSchema, verifyPaymentSchema } from '../validators/order.js'

const router = Router()

router.use(protect, restrictTo('user')) // customers only

router.post('/', validate(createOrderSchema), createOrder)
router.post('/verify', validate(verifyPaymentSchema), verifyPayment)
router.get('/mine', myOrders)

export default router