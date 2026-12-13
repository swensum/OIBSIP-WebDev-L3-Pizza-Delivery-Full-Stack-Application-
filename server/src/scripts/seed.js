import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Ingredient from '../models/Ingredient.js'
import Pizza from '../models/Pizza.js'
import Setting from '../models/Setting.js'

// [type, slug, name, emoji, price, starting stock, low-stock threshold]
const INGREDIENTS = [
  ['base', 'classic', 'Classic Hand-Tossed', '🍞', 149, 50, 20],
  ['base', 'thin', 'Thin & Crispy', '🥖', 139, 50, 20],
  ['base', 'cheese-burst', 'Cheese Burst', '🧀', 189, 50, 20],
  ['base', 'whole-wheat', 'Whole Wheat', '🌾', 159, 50, 20],
  ['base', 'multigrain', 'Multigrain', '🥯', 169, 50, 20],

  ['sauce', 'tomato-basil', 'Tomato Basil', '🍅', 20, 60, 15],
  ['sauce', 'arrabbiata', 'Spicy Arrabbiata', '🌶️', 25, 60, 15],
  ['sauce', 'pesto', 'Basil Pesto', '🌿', 35, 60, 15],
  ['sauce', 'bbq', 'Smoky BBQ', '🔥', 30, 60, 15],
  ['sauce', 'white-garlic', 'White Garlic', '🧄', 30, 60, 15],

  ['cheese', 'mozzarella', 'Mozzarella', '🧀', 40, 60, 15],
  ['cheese', 'cheddar', 'Cheddar', '🟡', 45, 60, 15],
  ['cheese', 'parmesan', 'Parmesan', '🥛', 55, 60, 15],
  ['cheese', 'four-cheese', 'Four-Cheese Blend', '✨', 70, 60, 15],

  ['veggie', 'onion', 'Onion', '🧅', 15, 80, 20],
  ['veggie', 'capsicum', 'Capsicum', '🫑', 15, 80, 20],
  ['veggie', 'mushroom', 'Mushroom', '🍄', 25, 80, 20],
  ['veggie', 'sweet-corn', 'Sweet Corn', '🌽', 20, 80, 20],
  ['veggie', 'olives', 'Black Olives', '🫒', 25, 80, 20],
  ['veggie', 'jalapeno', 'Jalapeño', '🌶️', 20, 80, 20],
  ['veggie', 'tomato', 'Tomato', '🍅', 15, 80, 20],
  ['veggie', 'paneer', 'Paneer', '🧈', 40, 80, 20],
]

// recipe uses ingredient slugs; they are turned into ids below
const PIZZAS = [
  {
    slug: 'margherita',
    name: 'Margherita',
    description: 'Tomato, mozzarella and fresh basil.',
    tags: ['veg', 'bestseller'],
    prices: { S: 199, M: 299, L: 399 },
    recipe: { base: 'classic', sauce: 'tomato-basil', cheese: 'mozzarella', veggies: ['tomato'] },
  },
  {
    slug: 'farmhouse',
    name: 'Farmhouse',
    description: 'Loaded with onion, capsicum, mushroom and sweet corn.',
    tags: ['veg'],
    prices: { S: 249, M: 349, L: 449 },
    recipe: { base: 'classic', sauce: 'tomato-basil', cheese: 'mozzarella', veggies: ['onion', 'capsicum', 'mushroom', 'sweet-corn'] },
  },
  {
    slug: 'paneer-tikka',
    name: 'Paneer Tikka',
    description: 'Smoky BBQ sauce, paneer, onion and capsicum.',
    tags: ['veg', 'spicy'],
    prices: { S: 259, M: 359, L: 459 },
    recipe: { base: 'classic', sauce: 'bbq', cheese: 'mozzarella', veggies: ['paneer', 'onion', 'capsicum'] },
  },
  {
    slug: 'spicy-jalapeno',
    name: 'Spicy Jalapeño',
    description: 'Arrabbiata heat with jalapeños, onion and olives.',
    tags: ['veg', 'spicy'],
    prices: { S: 239, M: 339, L: 439 },
    recipe: { base: 'thin', sauce: 'arrabbiata', cheese: 'cheddar', veggies: ['jalapeno', 'onion', 'olives'] },
  },
  {
    slug: 'pesto-garden',
    name: 'Pesto Garden',
    description: 'Basil pesto with mushroom, olives and tomato.',
    tags: ['veg'],
    prices: { S: 269, M: 369, L: 469 },
    recipe: { base: 'whole-wheat', sauce: 'pesto', cheese: 'mozzarella', veggies: ['mushroom', 'olives', 'tomato'] },
  },
  {
    slug: 'four-cheese-burst',
    name: 'Four Cheese Burst',
    description: 'Cheese burst crust with a four-cheese blend.',
    tags: ['veg', 'bestseller'],
    prices: { S: 299, M: 399, L: 499 },
    recipe: { base: 'cheese-burst', sauce: 'tomato-basil', cheese: 'four-cheese', veggies: [] },
  },
]

await connectDB()

// 1. Ingredients (stock is only set the FIRST time, never overwritten)
for (const [type, slug, name, emoji, price, stock, threshold] of INGREDIENTS) {
  await Ingredient.updateOne(
    { slug },
    {
      $set: { type, name, emoji, price },
      $setOnInsert: { stock, threshold, isActive: true },
    },
    { upsert: true },
  )
}

// 2. Pizzas (recipes point at the ingredient documents)
const docs = await Ingredient.find().select('slug')
const idOf = Object.fromEntries(docs.map((d) => [d.slug, d._id]))

for (const p of PIZZAS) {
  await Pizza.updateOne(
    { slug: p.slug },
    {
      $set: {
        name: p.name,
        description: p.description,
        tags: p.tags,
        prices: p.prices,
        recipe: {
          base: idOf[p.recipe.base],
          sauce: idOf[p.recipe.sauce],
          cheese: idOf[p.recipe.cheese],
          veggies: p.recipe.veggies.map((s) => idOf[s]),
        },
      },
      $setOnInsert: { isActive: true, image: null },
    },
    { upsert: true },
  )
}

// 3. Settings (tax + delivery fee defaults)
await Setting.get()

console.log(`Seeded: ${await Ingredient.countDocuments()} ingredients, ${await Pizza.countDocuments()} pizzas`)
await mongoose.connection.close()