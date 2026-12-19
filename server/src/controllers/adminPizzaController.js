import Ingredient from '../models/Ingredient.js'
import Pizza from '../models/Pizza.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const POPULATE = 'recipe.base recipe.sauce recipe.cheese recipe.veggies'
const SELECT = 'name emoji stock isActive'

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const brief = (i) => (i ? { _id: String(i._id), name: i.name, emoji: i.emoji } : null)

function serializePizza(p) {
  const { base, sauce, cheese, veggies } = p.recipe
  return {
    _id: String(p._id),
    slug: p.slug,
    name: p.name,
    description: p.description,
    tags: p.tags,
    prices: { S: p.prices.S, M: p.prices.M, L: p.prices.L },
    image: p.image || null,
    isActive: p.isActive,
    // Sold out when any ingredient in the recipe is out of stock or hidden
    soldOut: [base, sauce, cheese, ...veggies].some((i) => !i || !i.isActive || i.stock < 1),
    recipe: {
      base: brief(base),
      sauce: brief(sauce),
      cheese: brief(cheese),
      veggies: veggies.filter(Boolean).map(brief),
    },
  }
}

const loadPizza = (id) => Pizza.findById(id).populate(POPULATE, SELECT)

// Each recipe slot must hold an ingredient of the right type
async function checkRecipe({ base, sauce, cheese, veggies }) {
  const found = await Ingredient.find({ _id: { $in: [base, sauce, cheese, ...veggies] } }).select('type')
  const typeOf = new Map(found.map((i) => [String(i._id), i.type]))
  const expect = (id, type, label) => {
    if (typeOf.get(id) !== type) throw ApiError.badRequest(`Please pick a valid ${label}`)
  }
  expect(base, 'base', 'base')
  expect(sauce, 'sauce', 'sauce')
  expect(cheese, 'cheese', 'cheese')
  veggies.forEach((id) => expect(id, 'veggie', 'vegetable'))
}

export const listAdminPizzas = asyncHandler(async (req, res) => {
  const pizzas = await Pizza.find().sort({ createdAt: 1, _id: 1 }).populate(POPULATE, SELECT)
  res.json({ pizzas: pizzas.map(serializePizza) })
})

export const createPizza = asyncHandler(async (req, res) => {
  const { slug, recipe, ...fields } = req.body
  await checkRecipe(recipe)

  const pizza = await Pizza.create({ ...fields, slug: slug || slugify(fields.name), recipe })
  res.status(201).json({ pizza: serializePizza(await loadPizza(pizza._id)) })
})

export const updatePizza = asyncHandler(async (req, res) => {
  const { recipe, ...fields } = req.body
  const update = { ...fields }
  if (recipe) {
    await checkRecipe(recipe)
    update.recipe = recipe
  }

  const pizza = await Pizza.findByIdAndUpdate(req.params.id, { $set: update }, { returnDocument: 'after', runValidators: true })
  if (!pizza) throw ApiError.notFound('Pizza not found')

  res.json({ pizza: serializePizza(await loadPizza(pizza._id)) })
})