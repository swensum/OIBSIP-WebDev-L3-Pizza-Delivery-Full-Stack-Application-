import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { InventoryItem } from '../models/InventoryItem.js';
import { Pizza } from '../models/Pizza.js';
import { Setting } from '../models/Setting.js';

const T = env.inventory.defaultThreshold;

const inventory = [
  // 5 pizza bases
  { category: 'base', name: 'Classic Hand-Tossed', price: 120, stock: 100, description: 'Soft, chewy, golden crust' },
  { category: 'base', name: 'Thin & Crispy', price: 110, stock: 100, description: 'Light and cracker-crisp' },
  { category: 'base', name: 'Cheese Burst', price: 160, stock: 80, description: 'Molten cheese in the rim' },
  { category: 'base', name: 'Whole Wheat', price: 130, stock: 80, description: 'Nutty and wholesome' },
  { category: 'base', name: 'Multigrain', price: 140, stock: 70, description: 'Seeds and ancient grains' },
  // 5 sauces
  { category: 'sauce', name: 'Tomato Basil', price: 20, stock: 100, description: 'Classic and fresh' },
  { category: 'sauce', name: 'Spicy Arrabbiata', price: 25, stock: 100, description: 'Chilli-kissed tomato' },
  { category: 'sauce', name: 'Garlic White', price: 30, stock: 90, description: 'Creamy garlic' },
  { category: 'sauce', name: 'Pesto', price: 35, stock: 80, description: 'Basil, pine nut and olive oil' },
  { category: 'sauce', name: 'Smoky BBQ', price: 30, stock: 90, description: 'Sweet and smoky' },
  // cheeses
  { category: 'cheese', name: 'Mozzarella', price: 40, stock: 120, description: 'Stretchy and mild' },
  { category: 'cheese', name: 'Cheddar', price: 45, stock: 100, description: 'Sharp and rich' },
  { category: 'cheese', name: 'Parmesan', price: 55, stock: 80, description: 'Nutty and aged' },
  { category: 'cheese', name: 'Vegan Cheese', price: 60, stock: 60, description: 'Plant-based melt' },
  { category: 'cheese', name: 'Four-Cheese Blend', price: 70, stock: 70, description: 'Mozzarella, cheddar, parmesan, provolone' },
  // vegetables
  { category: 'veg', name: 'Onion', price: 10, stock: 200 },
  { category: 'veg', name: 'Capsicum', price: 12, stock: 200 },
  { category: 'veg', name: 'Mushroom', price: 20, stock: 150 },
  { category: 'veg', name: 'Black Olives', price: 20, stock: 150 },
  { category: 'veg', name: 'Jalapeño', price: 15, stock: 150 },
  { category: 'veg', name: 'Sweet Corn', price: 15, stock: 150 },
  { category: 'veg', name: 'Tomato', price: 10, stock: 200 },
  { category: 'veg', name: 'Paneer', price: 30, stock: 120 },
].map((i) => ({ ...i, threshold: T }));

async function main() {
  await connectDB();

  // Admin account: only ever created here, never through a public endpoint.
  if (!env.admin.email || !env.admin.password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.');
  }
  const passwordHash = await bcrypt.hash(env.admin.password, 12);
  await User.findOneAndUpdate(
    { email: env.admin.email.toLowerCase() },
    { name: env.admin.name, email: env.admin.email.toLowerCase(), passwordHash, role: 'admin', isVerified: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log(`Admin ready: ${env.admin.email}`);

  // Inventory: insert missing items only, so re-running never resets live stock.
  let added = 0;
  for (const item of inventory) {
    const res = await InventoryItem.updateOne(
      { name: item.name, category: item.category },
      { $setOnInsert: item },
      { upsert: true }
    );
    if (res.upsertedCount) added += 1;
  }
  console.log(`Inventory: ${added} new item(s), ${inventory.length - added} already present`);

  // Menu pizzas built from seeded ingredients.
  const find = async (name) => (await InventoryItem.findOne({ name }))._id;
  const menu = [
    { name: 'Margherita', description: 'Tomato, mozzarella and fresh basil.', tags: ['veg', 'bestseller'], sizePrices: { S: 199, M: 299, L: 399 }, recipe: { base: 'Classic Hand-Tossed', sauce: 'Tomato Basil', cheese: 'Mozzarella', veggies: ['Tomato'] } },
    { name: 'Farmhouse', description: 'Loaded with garden vegetables.', tags: ['veg'], sizePrices: { S: 249, M: 349, L: 449 }, recipe: { base: 'Thin & Crispy', sauce: 'Tomato Basil', cheese: 'Mozzarella', veggies: ['Onion', 'Capsicum', 'Mushroom', 'Sweet Corn'] } },
    { name: 'Paneer Tikka', description: 'Smoky BBQ, paneer and onions.', tags: ['veg', 'spicy'], sizePrices: { S: 259, M: 359, L: 459 }, recipe: { base: 'Classic Hand-Tossed', sauce: 'Smoky BBQ', cheese: 'Cheddar', veggies: ['Paneer', 'Onion', 'Capsicum'] } },
    { name: 'Spicy Jalapeño', description: 'Arrabbiata heat with jalapeños.', tags: ['veg', 'spicy'], sizePrices: { S: 239, M: 339, L: 439 }, recipe: { base: 'Thin & Crispy', sauce: 'Spicy Arrabbiata', cheese: 'Cheddar', veggies: ['Jalapeño', 'Onion', 'Black Olives'] } },
    { name: 'Pesto Garden', description: 'Basil pesto with mushrooms and olives.', tags: ['veg'], sizePrices: { S: 269, M: 369, L: 469 }, recipe: { base: 'Multigrain', sauce: 'Pesto', cheese: 'Parmesan', veggies: ['Mushroom', 'Black Olives', 'Tomato'] } },
    { name: 'Four Cheese Burst', description: 'Cheese burst crust and four cheeses.', tags: ['veg', 'bestseller'], sizePrices: { S: 299, M: 399, L: 499 }, recipe: { base: 'Cheese Burst', sauce: 'Garlic White', cheese: 'Four-Cheese Blend', veggies: [] } },
  ];
  let pizzas = 0;
  for (const p of menu) {
    const recipe = {
      base: await find(p.recipe.base),
      sauce: await find(p.recipe.sauce),
      cheese: await find(p.recipe.cheese),
      veggies: await Promise.all(p.recipe.veggies.map(find)),
    };
    const res = await Pizza.updateOne({ name: p.name }, { $setOnInsert: { ...p, recipe } }, { upsert: true });
    if (res.upsertedCount) pizzas += 1;
  }
  console.log(`Menu: ${pizzas} new pizza(s)`);

  await Setting.updateOne(
    { key: 'global' },
    { $setOnInsert: { key: 'global', alertEmail: env.admin.alertEmail, defaultThreshold: T } },
    { upsert: true }
  );
  console.log('Settings ready. Seeding complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
