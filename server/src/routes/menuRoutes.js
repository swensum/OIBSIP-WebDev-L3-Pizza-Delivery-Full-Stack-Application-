import { Router } from 'express'
import { listIngredients, listPizzas } from '../controllers/menuController.js'

const router = Router()

router.get('/pizzas', listPizzas)
router.get('/ingredients', listIngredients)

export default router