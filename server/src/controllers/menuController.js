import Ingredient from '../models/Ingredient.js'
import Pizza from '../models/Pizza.js'
import { asyncHandler } from '../utils/asyncHandler.js'

// House menu. "soldOut" is true when any ingredient in the recipe is out of stock or hidden.
export const listPizzas = asyncHandler(async (req, res) => {
  const pizzas = await Pizza.find({ isActive: true })
    .sort({ createdAt: 1, _id: 1 })
    .populate('recipe.base recipe.sauce recipe.cheese recipe.veggies', 'stock isActive')
    .lean()

  res.json({
    pizzas: pizzas.map((p) => {
      const { base, sauce, cheese, veggies = [] } = p.recipe
      const soldOut = [base, sauce, cheese, ...veggies].some((i) => !i || !i.isActive || i.stock < 1)
      return {
        id: p.slug, // the frontend already uses this as the pizza id
        name: p.name,
        description: p.description,
        tags: p.tags,
        prices: { S: p.prices.S, M: p.prices.M, L: p.prices.L },
        image: p.image || null,
        soldOut,
      }
    }),
  })
})

// Builder options, grouped by step. Exact stock numbers stay private; only "inStock" is shared.
const GROUP = { base: 'bases', sauce: 'sauces', cheese: 'cheeses', veggie: 'veggies' }

export const listIngredients = asyncHandler(async (req, res) => {
  const items = await Ingredient.find({ isActive: true }).sort({ createdAt: 1, _id: 1 }).lean()

  const grouped = { bases: [], sauces: [], cheeses: [], veggies: [] }
  for (const i of items) {
    grouped[GROUP[i.type]].push({
      id: i.slug,
      name: i.name,
      emoji: i.emoji,
      price: i.price,
      inStock: i.stock > 0,
    })
  }
  res.json(grouped)
})