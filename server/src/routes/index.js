import { Router } from 'express'
import authRoutes from './authRoutes.js'
import menuRoutes from './menuRoutes.js'
import orderRoutes from './orderRoutes.js'
const router = Router()

router.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})
router.use('/auth', authRoutes)
router.use(menuRoutes)
router.use('/orders', orderRoutes)
export default router