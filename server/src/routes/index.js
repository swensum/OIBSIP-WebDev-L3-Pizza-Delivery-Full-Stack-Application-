import { Router } from 'express'

const router = Router()

router.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

// Later parts mount more routers here:
// router.use('/auth', authRoutes)
// router.use('/pizzas', pizzaRoutes)

export default router
