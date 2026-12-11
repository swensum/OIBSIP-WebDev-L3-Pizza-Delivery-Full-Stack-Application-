import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Ingredient from '../models/Ingredient.js'

await connectDB()
await Ingredient.deleteMany({ slug: 'test-base' })

// 1. Create one with low stock
const item = await Ingredient.create({
  type: 'base',
  slug: 'test-base',
  name: 'Test Base',
  price: 100,
  stock: 10,
  threshold: 20,
})
console.log('Created:', item.toJSON())
console.log('isLow with stock 10 / threshold 20:', item.isLow)

// 2. Restock it
item.stock = 50
await item.save()
console.log('isLow after restock to 50:', item.isLow)

// 3. Negative stock must be rejected
try {
  item.stock = -5
  await item.save()
  console.log('PROBLEM: negative stock was allowed')
} catch (e) {
  console.log('Negative stock rejected:', e.errors.stock.message)
}

// 4. Duplicate slug must be rejected
try {
  await Ingredient.create({ type: 'base', slug: 'test-base', name: 'Copy', price: 1 })
  console.log('PROBLEM: duplicate slug was allowed')
} catch (e) {
  console.log('Duplicate slug rejected, code:', e.code)
}

await Ingredient.deleteOne({ slug: 'test-base' })
await mongoose.connection.close()