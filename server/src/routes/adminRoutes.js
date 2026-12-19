import { Router } from 'express'
import { createPizza, listAdminPizzas, updatePizza } from '../controllers/adminPizzaController.js'
import upload from '../middleware/upload.js'
import { uploadPizzaImage } from '../controllers/uploadController.js'

import {
  createIngredient,
  listIngredients,
  listOrders,
  updateIngredient,
  updateOrderStatus,
} from '../controllers/adminController.js'
import { protect, restrictTo } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { createIngredientSchema, orderStatusSchema, updateIngredientSchema, createPizzaSchema, updatePizzaSchema } from '../validators/admin.js'

const router = Router()

router.use(protect, restrictTo('admin')) // admins only, for every route below

router.get('/ingredients', listIngredients)
router.post('/ingredients', validate(createIngredientSchema), createIngredient)
router.patch('/ingredients/:id', validate(updateIngredientSchema), updateIngredient)

router.get('/orders', listOrders)
router.patch('/orders/:orderNumber/status', validate(orderStatusSchema), updateOrderStatus)
router.get('/pizzas', listAdminPizzas)
router.post('/pizzas', validate(createPizzaSchema), createPizza)
router.patch('/pizzas/:id', validate(updatePizzaSchema), updatePizza)
router.post('/upload', upload.single('image'), uploadPizzaImage)
export default router