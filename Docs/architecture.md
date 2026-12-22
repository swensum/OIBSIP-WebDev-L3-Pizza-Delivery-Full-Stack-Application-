# Architecture

**Version 1.0 · Last updated 22 December 2026**

This document explains how Forno is put together: the parts, how they talk to each other, and the reasons behind the main decisions. Diagrams use Mermaid and display automatically on GitHub and in most Markdown viewers.

---

## 1. System overview

```mermaid
flowchart LR
  UI["React app (browser)"]
  subgraph SERVER["Node.js + Express server"]
    API["REST API"]
    WS["Socket.io"]
    JOB["Low-stock job (node-cron)"]
  end
  DB[("MongoDB Atlas")]
  RZP["Razorpay"]
  MAIL["Email provider"]
  CLD["Cloudinary"]
  UI -->|"HTTPS (JSON)"| API
  UI <-->|"WebSocket"| WS
  API --> DB
  API --> RZP
  API --> MAIL
  API --> CLD
  JOB --> DB
  JOB --> MAIL
```

| Part | Responsibility |
|---|---|
| **React app** | Everything the user sees. Talks to the server only through the REST API and one WebSocket connection |
| **REST API** | Business rules: accounts, pricing, stock, orders, payments, admin actions |
| **Socket.io** | Pushes order updates instantly to the right people |
| **Low-stock job** | Runs on a schedule inside the server and emails the admin |
| **MongoDB Atlas** | The only place data is stored |
| **Razorpay** | Takes the payment; the server verifies it |
| **Email provider** | Verification, password reset and low-stock emails |
| **Cloudinary** | Stores pizza photos |

## 2. Technology choices

| Need | Choice | Why |
|---|---|---|
| UI | React + Vite | Fast development, huge ecosystem |
| Styling | Tailwind CSS 4 with design tokens | Consistent look; light and dark themes by swapping tokens |
| Animation | Framer Motion | Declarative, accessible animation |
| Server data in the UI | TanStack Query | Caching, loading and error states, easy refresh |
| Client-only state | Zustand | The cart is small and simple |
| API | Express | Standard and well understood |
| Database | MongoDB + Mongoose | Orders and menu items map naturally to documents |
| Live updates | Socket.io | Rooms make "send only to this customer" easy; falls back to polling |
| Validation | zod | One schema per request; clear field errors |

## 3. Frontend architecture

```
client/src/
├── pages/        One file per screen (pages/auth, pages/admin)
├── components/   Reusable pieces (components/auth, components/admin)
├── layouts/      Public, Auth, Customer (Dashboard) and Admin shells
├── context/      AuthContext: who is signed in
├── store/        cartStore (Zustand)
├── lib/          api client, queries, socket, helpers
├── App.jsx       All routes
└── index.css     Design tokens
```

**Where state lives**

| Kind of state | Where | Examples |
|---|---|---|
| Data owned by the server | TanStack Query cache | Pizzas, ingredients, orders, admin lists |
| Who is signed in | `AuthContext` | user, login, logout |
| Shopping cart | Zustand store (in memory) | cart items, delivery or pickup, drawer open |
| Form fields | Local component state | Checkout form, modals |
| Theme | `localStorage` | `forno-theme` |

**Routing and access control.** `RequireAuth` guards `/app/*` (customers) and `/admin/*` (admins). `GuestOnly` sends signed-in users away from the login and register pages. A customer who opens an admin URL is redirected to the customer app, and the other way round.

**API client (`lib/api.js`).** One axios instance that adds the access token to each request and, when the server answers 401 for an expired token, asks for a new one and repeats the request once. Only one renewal happens at a time, so several parallel requests do not fight over the cookie.

**Real time.** `lib/socket.js` keeps one connection. Customers listen for `order:updated`; admins listen for `order:new` and `order:updated`. Each event refreshes the relevant cached data and shows a toast. A 30-second poll remains as a safety net.

## 4. Backend architecture

```
server/src/
├── config/        env.js (settings), db.js (connection)
├── routes/        URL → controller mapping
├── middleware/    auth (protect, restrictTo), validate, errorHandler
├── validators/    zod schemas
├── controllers/   Request handlers
├── services/      email, razorpay, orderService (pricing, stock)
├── models/        User, Ingredient, Pizza, Order, Setting
├── jobs/          lowStockJob
├── scripts/       seed, seedAdmin, runLowStock
├── utils/         ApiError, asyncHandler, tokens
├── socket.js      Socket.io setup and rooms
├── app.js         Express app and middleware
└── server.js      Start-up, scheduling, shutdown
```

**Request path:** `route → (rate limit) → authentication → role check → validation → controller → service → model → database`. Errors from any step reach one central handler that returns the same JSON shape every time.

**Layers**

- *Controllers* are thin: read the request, call services, send the response.
- *Services* hold the business logic that is shared or sensitive (pricing, stock, payments, email).
- *Models* describe the data and small rules (for example the allowed order status steps).

## 5. Authentication and sessions

| Token | Lifetime | Stored | Purpose |
|---|---|---|---|
| Access token (JWT) | 15 minutes | In memory in the browser | Sent as `Authorization: Bearer ...` |
| Refresh token (JWT) | 7 days | `httpOnly` cookie; only a **hash** is stored in the database | Gets a new access token; replaced on every use |

- Passwords are hashed with bcrypt (cost 12).
- Verification and reset tokens are random; only their hashes are stored. The raw token exists only in the email.
- Changing the password or resetting it replaces the refresh token, which signs out other devices.
- Login failures give one generic message so the system does not reveal which emails exist.
- Roles: `user` and `admin`. Registration can only create `user`.

## 6. The payment flow

```mermaid
sequenceDiagram
  participant C as Customer browser
  participant S as Forno API
  participant D as MongoDB
  participant R as Razorpay
  participant A as Admin screens
  C->>S: POST /orders (pizza ids, sizes, quantities)
  S->>D: read prices and stock
  S->>D: save order as pending_payment
  S->>R: create Razorpay order for the total
  R-->>S: Razorpay order id
  S-->>C: order id, key id, amount
  C->>R: payment window, customer pays
  R-->>C: payment id and signature
  C->>S: POST /orders/verify
  S->>S: check the signature
  S->>D: mark paid, deduct stock, status received
  S-->>C: confirmed order
  S-->>A: live event order:new
```

Key protections:

- The browser never sends a price. The server recalculates everything.
- The payment signature proves Razorpay confirmed the payment; without a valid signature nothing changes.
- The confirmation step is safe to repeat: a second call returns the same result and does not deduct stock twice.
- Stock is deducted with one conditional update per ingredient ("only if enough is left"), so two customers can never take the last unit together. If any ingredient is short, the deductions already made are put back, the order is cancelled and a refund is requested.

## 7. Order status

```mermaid
stateDiagram-v2
  [*] --> pending_payment
  pending_payment --> received: payment verified
  pending_payment --> cancelled: stock ran out during payment
  received --> kitchen: admin
  kitchen --> delivery: admin
  delivery --> delivered: admin
  delivered --> [*]
```

The order model refuses any other jump, so an order cannot go from "received" straight to "delivered". The admin interface only offers the next valid step.

## 8. Real-time design

- A connection is accepted only with a valid access token.
- Customers join a private room (`user:<id>`); admins join the `admins` room.
- Status change → one event to the order's owner and one to the admins. Customers never receive other customers' orders.
- If the token expired while the page stayed open, the client renews it and reconnects.

## 9. Background job

`jobs/lowStockJob.js` starts with the server and runs on a cron schedule (default every 30 minutes):

1. Clear the "already reported" mark on ingredients that were restocked.
2. Find active ingredients where stock is below the threshold and that were not reported in the last 24 hours.
3. Send **one** email listing all of them to the admin(s).
4. Mark them as reported (only after the email was sent, so a failure is retried next time).

The job cannot overlap with itself. The same function can be run by hand with `npm run job:stock`.

## 10. Security overview

| Threat | Protection |
|---|---|
| Price tampering | Server-side pricing; unknown request fields are dropped by validation |
| Fake payment | Razorpay signature verified with a timing-safe comparison |
| Overselling | Atomic conditional stock updates |
| Password theft | bcrypt hashes; tokens stored as hashes; password never returned by queries |
| Token theft | Short access token kept in memory; refresh token in an httpOnly cookie |
| Brute force and spam | Rate limits (300 requests / 15 min on the API, 30 / 15 min on login, register, reset) |
| Cross-site requests | CORS limited to the website address; `SameSite` cookie |
| Unauthorised admin access | Admin role checked on every admin route; admins cannot be created by registration |
| Bad input | zod validation on every write; Mongoose validation as a second layer |
| Information leakage | Generic messages for login and "forgot password"; stack traces hidden in production |
| Insecure headers | Helmet |

## 11. Configuration

All settings come from environment variables (see [setup.md](setup.md)). The server refuses to start if the database address or the two JWT secrets are missing. Business settings that an owner may change (tax percent, delivery fee, alert email) live in the `settings` collection.

## 12. Design decisions (and why)

| Decision | Reason |
|---|---|
| Server calculates all prices | Customers must never be able to change what they pay |
| Stock deducted after payment, not at checkout | Abandoned checkouts must not lock up stock |
| Recipes are lists of ingredients for house pizzas **and** custom pizzas | One stock rule for everything |
| Orders store a copy of names and prices | Old orders stay correct when the menu changes later |
| Access token in memory, refresh token in a cookie | Limits what a script injected into the page could steal |
| One refresh token per user | Simple, and a new sign-in or a password change signs out the old session |
| Socket.io plus a slow poll | Instant updates, with a fallback if a connection drops |
| Low-stock job inside the API process | Fewer moving parts; fine for one shop |
| Hide instead of delete (pizzas, ingredients) | Keeps order history intact and is reversible |
| zod at the edge, one error format | Every client gets the same predictable errors |
