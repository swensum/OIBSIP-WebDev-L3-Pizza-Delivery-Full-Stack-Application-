# Database

**Version 1.0 · Last updated 22 December 2026**

Forno stores everything in **MongoDB Atlas** (database name `forno`), accessed through Mongoose. There are five collections.

---

## 1. Relationships

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  ORDER ||--|{ ORDER_ITEM : contains
  PIZZA ||--o{ ORDER_ITEM : "sold as"
  PIZZA }o--o{ INGREDIENT : "recipe uses"
  ORDER_ITEM }o--o{ INGREDIENT : consumes
  SETTING {
    string key
    number taxPercent
    number deliveryFee
    string alertEmail
  }
```

`ORDER_ITEM` is not a separate collection: items are stored inside the order document.

| Collection | Purpose | Seeded |
|---|---|---|
| `users` | Customers and admins | Admin by `npm run seed:admin` |
| `ingredients` | Bases, sauces, cheeses, vegetables, with stock | Yes (22 items) |
| `pizzas` | The house menu, each with a recipe | Yes (6 pizzas) |
| `orders` | Every order with its items, totals, payment and status history | No |
| `settings` | One document with tax, delivery fee and alert email | Created on first use |

## 2. `users`

| Field | Type | Notes |
|---|---|---|
| `name` | string | 2 to 60 characters |
| `email` | string | Unique, saved in lowercase |
| `password` | string | **bcrypt hash**, never returned by queries |
| `role` | `user` \| `admin` | Default `user` |
| `isVerified` | boolean | Must be true to sign in |
| `verifyTokenHash`, `verifyTokenExpires` | string, date | Email verification (24 hours); hash only |
| `resetTokenHash`, `resetTokenExpires` | string, date | Password reset (1 hour); hash only |
| `refreshTokenHash` | string | Hash of the current refresh token |
| `createdAt`, `updatedAt` | date | Automatic |

Private fields (password and all token fields) are removed whenever a user is sent as JSON.

## 3. `ingredients`

| Field | Type | Notes |
|---|---|---|
| `type` | `base` \| `sauce` \| `cheese` \| `veggie` | Decides which builder step it belongs to |
| `slug` | string | Unique, stable id (for example `thin`, `tomato-basil`) |
| `name`, `emoji` | string | Shown to customers |
| `price` | number | Added to a custom pizza |
| `stock` | number | Units left. Never below 0 |
| `threshold` | number | Minimum level. Default 20 |
| `isActive` | boolean | Hidden from customers when false |
| `lastAlertAt` | date | When the low-stock email last mentioned it |
| `isLow` | virtual | `stock < threshold`, calculated, not stored |

## 4. `pizzas`

| Field | Type | Notes |
|---|---|---|
| `name` | string | Unique |
| `slug` | string | Unique id used by the website (for example `margherita`) |
| `description` | string | Up to 200 characters |
| `tags` | array | Any of `veg`, `spicy`, `bestseller` |
| `prices` | object | `{ S, M, L }` in rupees |
| `image` | string \| null | Cloudinary link or path |
| `recipe` | object | `{ base, sauce, cheese, veggies[] }`, all references to `ingredients` |
| `isActive` | boolean | Hidden from customers when false |

"Sold out" is **not stored**. It is worked out when the menu is requested: any ingredient in the recipe that is out of stock or hidden makes the pizza sold out.

## 5. `orders`

| Field | Type | Notes |
|---|---|---|
| `orderNumber` | string | Friendly unique id, for example `FRN-75125E` |
| `user` | reference | The customer |
| `mode` | `delivery` \| `pickup` | |
| `customer` | object | `name`, `phone` (10 digits), `address`, `notes` |
| `items` | array | See below |
| `pricing` | object | `subtotal`, `taxPercent`, `tax`, `deliveryFee`, `discount`, `total` |
| `payment` | object | `status` (`pending`, `paid`, `failed`, `refunded`), `razorpayOrderId`, `razorpayPaymentId`, `paidAt` |
| `status` | string | `pending_payment`, `received`, `kitchen`, `delivery`, `delivered`, `cancelled` |
| `statusHistory` | array | Every status with its time |
| `stockDeducted` | boolean | Guarantees stock is deducted only once |

**Order item** (a copy of what was bought, so later menu edits do not change history):

| Field | Notes |
|---|---|
| `kind` | `house` or `custom` |
| `pizza` | Reference to the pizza (house only) |
| `name`, `size` | Size is `S`, `M`, `L` or `Custom` |
| `qty` | 1 to 20 |
| `unitPrice` | Price of one pizza at the time of purchase |
| `details` | Text of the recipe (custom pizzas) |
| `ingredients` | The ingredients **one** pizza uses; stock is reduced by quantity × each of these |

## 6. `settings`

A single document (`key: "main"`).

| Field | Default | Notes |
|---|---|---|
| `taxPercent` | 5 | 0 to 100 |
| `deliveryFee` | 40 | Rupees |
| `alertEmail` | none | If empty, low-stock emails go to every admin account |

There is no admin screen for these yet. To change them, edit the document in Atlas (**Browse Collections → settings**).

## 7. Indexes

| Collection | Index | Why |
|---|---|---|
| `users` | `email` (unique) | Login and duplicate check |
| `ingredients` | `slug` (unique), `type` | Builder grouping, lookups |
| `pizzas` | `name` (unique), `slug` (unique) | Menu lookups |
| `orders` | `orderNumber` (unique), `user`, `status`, `payment.razorpayOrderId`, `createdAt` (descending) | Order lists and payment confirmation |
| `settings` | `key` (unique) | Single document |

## 8. Seed data

`npm run seed` is safe to run repeatedly. It updates names and prices but **never resets stock**.

**Ingredients (22)**

| Type | Items (price in ₹) | Starting stock / minimum |
|---|---|---|
| Bases (5) | Classic Hand-Tossed 149, Thin & Crispy 139, Cheese Burst 189, Whole Wheat 159, Multigrain 169 | 50 / 20 |
| Sauces (5) | Tomato Basil 20, Spicy Arrabbiata 25, Basil Pesto 35, Smoky BBQ 30, White Garlic 30 | 60 / 15 |
| Cheeses (4) | Mozzarella 40, Cheddar 45, Parmesan 55, Four-Cheese Blend 70 | 60 / 15 |
| Vegetables (8) | Onion 15, Capsicum 15, Mushroom 25, Sweet Corn 20, Black Olives 25, Jalapeño 20, Tomato 15, Paneer 40 | 80 / 20 |

**Pizzas (6)**

| Pizza | S / M / L (₹) | Tags |
|---|---|---|
| Margherita | 199 / 299 / 399 | veg, bestseller |
| Farmhouse | 249 / 349 / 449 | veg |
| Paneer Tikka | 259 / 359 / 459 | veg, spicy |
| Spicy Jalapeño | 239 / 339 / 439 | veg, spicy |
| Pesto Garden | 269 / 369 / 469 | veg |
| Four Cheese Burst | 299 / 399 / 499 | veg, bestseller |

## 9. What happens to the data during an order

1. **Order created:** a new `orders` document with `status: pending_payment`, `payment.status: pending`.
2. **Payment verified:** `payment.status` becomes `paid`, each ingredient's `stock` goes down, `stockDeducted` becomes true, `status` becomes `received`.
3. **Admin moves it forward:** `status` changes and a line is added to `statusHistory`.
4. **Stock falls below a threshold:** the next job run reports the ingredient and sets its `lastAlertAt`.

## 10. Data protection and maintenance

- Passwords and all tokens are stored only as hashes.
- Orders keep personal details (name, phone, address). Treat the database as private; keep the connection string secret.
- On the free Atlas tier, automatic backups are not available. Export regularly (`mongodump`) or move to a paid tier with continuous backups before going live.
- To add another admin, set a different `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` and run `npm run seed:admin`.
