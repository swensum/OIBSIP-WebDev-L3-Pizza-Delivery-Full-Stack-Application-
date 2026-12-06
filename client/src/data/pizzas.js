// Sample menu data. Matches the pizzas created by the server seed script.
// Later this file is replaced by a call to GET /api/v1/pizzas.
// Put photos in client/public/pizzas/ and set `image` to e.g. '/pizzas/margherita.jpg'.
// While image is null, the card shows a warm gradient with an emoji instead.

export const pizzas = [
  {
    id: 'margherita',
    name: 'Margherita',
    description: 'Tomato, mozzarella and fresh basil.',
    tags: ['veg', 'bestseller'],
    prices: { S: 199, M: 299, L: 399 },
    image: null,
  },
  {
    id: 'farmhouse',
    name: 'Farmhouse',
    description: 'Loaded with onion, capsicum, mushroom and sweet corn.',
    tags: ['veg'],
    prices: { S: 249, M: 349, L: 449 },
    image: null,
  },
  {
    id: 'paneer-tikka',
    name: 'Paneer Tikka',
    description: 'Smoky BBQ sauce, paneer, onion and capsicum.',
    tags: ['veg', 'spicy'],
    prices: { S: 259, M: 359, L: 459 },
    image: null,
  },
  {
    id: 'spicy-jalapeno',
    name: 'Spicy Jalapeño',
    description: 'Arrabbiata heat with jalapeños, onion and olives.',
    tags: ['veg', 'spicy'],
    prices: { S: 239, M: 339, L: 439 },
    image: null,
  },
  {
    id: 'pesto-garden',
    name: 'Pesto Garden',
    description: 'Basil pesto with mushroom, olives and tomato.',
    tags: ['veg'],
    prices: { S: 269, M: 369, L: 469 },
    image: null,
  },
  {
    id: 'four-cheese-burst',
    name: 'Four Cheese Burst',
    description: 'Cheese burst crust with a four-cheese blend.',
    tags: ['veg', 'bestseller'],
    prices: { S: 299, M: 399, L: 499 },
    image: null,
  },
]

export const filters = [
  { key: 'all', label: 'All' },
  { key: 'veg', label: 'Veg' },
  { key: 'spicy', label: 'Spicy' },
  { key: 'bestseller', label: 'Bestsellers' },
]