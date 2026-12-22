# API Reference

**Version 1.0 · Last updated 22 December 2026**

Base address: `/api/v1` (for example `http://localhost:5001/api/v1`). All requests and responses use JSON.

---

## 1. Conventions

### Authentication

| Marker | Meaning |
|---|---|
| **Public** | No sign-in needed |
| **User** | Header `Authorization: Bearer <accessToken>` from a customer account |
| **Admin** | Same header, from an admin account (customers get `403`) |

The refresh token travels in an `httpOnly` cookie named `forno_refresh` (path `/api/v1/auth`). Browsers handle it automatically.

### Errors

Every error has the same shape:

```json
{ "message": "Please check the highlighted fields", "details": { "email": "Enter a valid email address" } }
```

`details` is present for validation errors (field name → message). In development a `stack` is added to server errors.

| Status | Meaning |
|---|---|
| 400 | Invalid input, invalid link, or a rule was broken |
| 401 | Not signed in, wrong credentials, or the access token expired |
| 403 | Not allowed (wrong role, or email not verified: `details.code = "EMAIL_NOT_VERIFIED"`) |
| 404 | Not found |
| 409 | Conflict (duplicate email, out of stock, not enough stock) |
| 429 | Too many requests |
| 502 / 503 | Payment service unavailable / not configured |

### Rate limits

300 requests per 15 minutes per address on `/api`; 30 per 15 minutes on register, login, forgot password, resend verification, reset and change password.

### Field rules

- **Password:** at least 8 characters, with a letter and a number.
- **Email:** valid format; saved in lowercase.
- **Phone:** exactly 10 digits.
- **Quantities:** 1 to 20 per item.

---

## 2. Authentication

| Method and path | Access | Body | Result |
|---|---|---|---|
| `POST /auth/register` | Public | `name`, `email`, `password` | `201` `{ message, emailSent }`. `409` if the email exists |
| `POST /auth/verify-email` | Public | `token` | `{ message }`; `400` if invalid or expired |
| `POST /auth/resend-verification` | Public | `email` | Always the same message (does not reveal whether the account exists) |
| `POST /auth/login` | Public | `email`, `password` | `{ accessToken, user }` and the refresh cookie. `401` wrong details; `403` not verified. Admin accounts cannot use this route |
| `POST /auth/admin/login` | Public | `email`, `password` | Same as above, admin accounts only |
| `POST /auth/refresh` | Cookie | none | New `{ accessToken, user }` and a new cookie |
| `POST /auth/logout` | Public | none | Clears the session |
| `GET /auth/me` | User or Admin | none | `{ user }` |
| `PATCH /auth/me` | User or Admin | `name` | `{ user }` |
| `POST /auth/change-password` | User or Admin | `currentPassword`, `newPassword` | `{ accessToken, user, message }`. Other devices are signed out |
| `POST /auth/forgot-password` | Public | `email` | Always the same message |
| `GET /auth/reset-password/:token` | Public | none | `{ valid: true }` or `400` (checks the link without using it) |
| `POST /auth/reset-password/:token` | Public | `password` | `{ message }`. The link works once |

**Login response**

```json
{
  "accessToken": "eyJhbGciOi...",
  "user": { "_id": "6b1d...", "name": "Sumit", "email": "sumit@example.com", "role": "user", "isVerified": true, "createdAt": "2026-12-12T10:09:47.811Z" }
}
```

---

## 3. Menu (public)

### `GET /pizzas`

Active pizzas, with `soldOut` calculated from stock.

```json
{
  "pizzas": [
    {
      "id": "margherita",
      "name": "Margherita",
      "description": "Tomato, mozzarella and fresh basil.",
      "tags": ["veg", "bestseller"],
      "prices": { "S": 199, "M": 299, "L": 399 },
      "image": null,
      "soldOut": false
    }
  ]
}
```

### `GET /ingredients`

Active ingredients grouped by builder step. Exact stock numbers are never shown, only `inStock`.

```json
{
  "bases": [ { "id": "classic", "name": "Classic Hand-Tossed", "emoji": "🍞", "price": 149, "inStock": true } ],
  "sauces": [], "cheeses": [], "veggies": []
}
```

---

## 4. Orders (customer)

### `POST /orders`: price the cart and start the payment

**Access:** User

```json
{
  "mode": "delivery",
  "customer": { "name": "Sumit", "phone": "9876543210", "address": "12 Test Street, Dharan", "notes": "Less spicy" },
  "items": [
    { "kind": "house", "pizza": "margherita", "size": "M", "qty": 2 },
    { "kind": "custom", "config": { "base": "thin", "sauce": "pesto", "cheese": "mozzarella", "veggies": ["mushroom", "olives"] }, "qty": 1 }
  ]
}
```

- `pizza` is the pizza `id` (slug). `config` holds ingredient `id`s (slugs).
- `address` is required (8+ characters) when `mode` is `delivery`.
- **No prices are accepted.** Any extra field is ignored.

**Response `201`**

```json
{
  "orderNumber": "FRN-75125E",
  "pricing": { "subtotal": 862, "taxPercent": 5, "tax": 43, "deliveryFee": 40, "discount": 0, "total": 945 },
  "razorpay": { "keyId": "rzp_test_xxxx", "orderId": "order_xxxx", "amount": 94500, "currency": "INR" }
}
```

`amount` is in paise. Errors: `400` (invalid item or ingredient), `409` (`"Sorry, Tomato is out of stock right now"`), `502` (payment service down), `503` (payments not configured).

### `POST /orders/verify`: confirm the payment

**Access:** User. Called with the three values Razorpay returns after payment.

```json
{ "razorpay_order_id": "order_xxxx", "razorpay_payment_id": "pay_xxxx", "razorpay_signature": "..." }
```

**Response `200`**

```json
{
  "order": {
    "id": "FRN-75125E", "status": "received", "mode": "delivery", "total": 945,
    "createdAt": "2026-12-15T07:54:43.574Z",
    "items": [ { "name": "Margherita", "size": "M", "qty": 2, "unitPrice": 299 } ]
  }
}
```

- Invalid signature → `400 Payment could not be verified`.
- Calling it again for an already confirmed order returns the same order and changes nothing.
- If stock ran out meanwhile → `409`, the order is cancelled and a refund is requested.

### `GET /orders/mine`

**Access:** User. The customer's confirmed orders, newest first (up to 50). Unpaid and cancelled orders are not included.

```json
{ "orders": [ { "id": "FRN-75125E", "status": "kitchen", "mode": "delivery", "total": 945, "createdAt": "...", "items": [ ... ] } ] }
```

---

## 5. Admin

All routes below need an **Admin** token.

### Ingredients

| Method and path | Body | Result |
|---|---|---|
| `GET /admin/ingredients?type=base` | none | `{ ingredients }`, each with `stock`, `threshold`, `isActive`, `isLow`. `type` is optional |
| `POST /admin/ingredients` | `type`, `slug`, `name`, `emoji?`, `price`, `stock?`, `threshold?` | `201` `{ ingredient }`. `409` if the slug exists |
| `PATCH /admin/ingredients/:id` | Any of `name`, `emoji`, `price`, `stock`, `threshold`, `isActive`, `stockDelta` | `{ ingredient }` |

`stock` sets an exact number. `stockDelta` adds or removes units safely while orders are coming in (for example `25` or `-10`); a removal that would go below zero returns `409`. Send one or the other, not both.

### Pizzas

| Method and path | Body | Result |
|---|---|---|
| `GET /admin/pizzas` | none | `{ pizzas }` including hidden ones, with the full recipe and `soldOut` |
| `POST /admin/pizzas` | `name`, `description`, `tags`, `prices {S,M,L}`, `image?`, `recipe`, `isActive?`, `slug?` | `201` `{ pizza }` |
| `PATCH /admin/pizzas/:id` | Any of the same fields | `{ pizza }` |

`recipe` is `{ "base": "<ingredient _id>", "sauce": "<_id>", "cheese": "<_id>", "veggies": ["<_id>", ...] }`. Each slot is checked: a sauce cannot be placed in the base slot. `image` is a link or path starting with `/` or `https://`, or empty for none. `409` if the name or slug already exists.

### Orders

| Method and path | Body | Result |
|---|---|---|
| `GET /admin/orders?status=kitchen` | none | `{ orders }` (up to 100, newest first, unpaid orders excluded). `status` is optional |
| `PATCH /admin/orders/:orderNumber/status` | `{ "status": "kitchen" \| "delivery" \| "delivered" }` | `{ order }`. `400` if the step is not the next valid one |

**Admin order shape** (adds customer, payment, pricing and history to the customer shape):

```json
{
  "id": "FRN-75125E", "status": "kitchen", "mode": "delivery", "total": 945, "createdAt": "...",
  "items": [ ... ],
  "customer": { "name": "Sumit", "phone": "9876543210", "address": "12 Test Street, Dharan", "notes": "" },
  "payment": { "status": "paid", "paidAt": "..." },
  "pricing": { "subtotal": 862, "tax": 43, "deliveryFee": 40, "discount": 0, "total": 945 },
  "history": [ { "status": "pending_payment", "at": "..." }, { "status": "received", "at": "..." }, { "status": "kitchen", "at": "..." } ]
}
```

### Image upload

`POST /admin/upload` (multipart form, field `image`; JPG, PNG or WebP, up to 5 MB) uploads the file to Cloudinary and returns `{ "image": "<link>" }`. The admin pizza form calls it automatically when a file is chosen, then saves the returned link in the pizza.

---

## 6. Health check

`GET /health` → `{ "status": "ok", "time": "..." }`. Public. Useful for hosting monitors.

---

## 7. Live events (Socket.io)

Connect to the server address with `auth: { token: <accessToken> }`. Connections without a valid token are refused with the error `unauthorized`.

| Event | Sent to | Payload | When |
|---|---|---|---|
| `order:updated` | The customer who owns the order | Customer order shape | The admin changed the status |
| `order:new` | All admins | Admin order shape | A payment was confirmed |
| `order:updated` | All admins | Admin order shape | Any status change (keeps several admin screens in sync) |

Customers join the room `user:<id>`, admins join `admins`.
