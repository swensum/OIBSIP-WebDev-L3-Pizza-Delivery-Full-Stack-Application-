# Project Implementation

**Version 1.0 · Last updated 22 December 2026**

This document explains **how Forno was built**: the order of the work, how each feature works in plain language, and where to find the code. It is the best starting point for a developer who needs to change something.

---

## 1. Build phases

The project was built in layers, so that each step could be seen working before the next one started.

| Phase | What was built | Result |
|---|---|---|
| 1. Foundation | Frontend project, design tokens (colours, fonts, light and dark themes), layouts, navbar, landing page | The look and the page structure |
| 2. Customer screens | Dashboard, pizza cards, filters, custom builder, cart drawer, order summary, order tracker, auth screens, admin login screen (using sample data) | The whole customer experience, clickable |
| 3. Backend foundation | Express server, MongoDB Atlas connection, central error handling, security middleware | A running API |
| 4. Data models | Users, ingredients, pizzas, orders, settings | The database design |
| 5. Accounts | Registration, email verification, login with JWT, refresh, forgot and reset password, admin seed script, email service | Real sign-up and sign-in |
| 6. Connecting the screens | Auth context, automatic token renewal, route guards, working auth pages | Login really works in the browser |
| 7. Menu data | Seed script, public menu and ingredient APIs; dashboard and builder read from the database | No more sample data |
| 8. Orders and payment | Server-side pricing, Razorpay order creation, signature verification, stock deduction, orders API; checkout opens the real payment window | The purchase flow works end to end |
| 9. Live tracking and admin APIs | Socket.io, admin APIs for inventory and orders, live status in the customer app | Instant updates |
| 10. Scheduled alerts | Low-stock job with a digest email | Automatic emails |
| 11. Admin panel | Inventory, order management and menu management screens | The owner can run the shop |
| 12. Finishing | Profile page, image upload, layout fixes, documentation | Ready for review |

## 2. How each feature works

### Registration and email verification

1. The form checks the input in the browser; the server checks it again (zod).
2. The server creates the user with `isVerified: false` and a random verification token. Only a **hash** of the token is saved.
3. An email with the link `/verify-email/<token>` is sent.
4. Opening the link calls the API once; if the token matches and is under 24 hours old, the account is verified.
5. Sign-in is refused until then.

**Code:** `server/src/controllers/authController.js`, `server/src/models/User.js`, `server/src/services/email.js`, `client/src/pages/auth/`.

### Sign-in and staying signed in

- Login returns a 15-minute access token (kept in memory) and sets a 7-day refresh cookie.
- When the page loads, `AuthContext` asks `/auth/refresh`. If the cookie is valid the user is signed in again without typing anything.
- When a request fails because the access token expired, `lib/api.js` renews it and repeats the request.

**Code:** `client/src/context/AuthContext.jsx`, `client/src/lib/api.js`, `server/src/utils/tokens.js`, `server/src/middleware/auth.js`.

### Menu and dashboard

The website asks `GET /pizzas`. The server reads the pizzas, looks at the stock of every ingredient in each recipe and marks the pizza `soldOut` when something is missing. Filters and search run in the browser.

**Code:** `server/src/controllers/menuController.js`, `client/src/pages/Dashboard.jsx`, `client/src/components/PizzaCard.jsx`.

### Custom pizza builder

- Ingredients come from `GET /ingredients`, grouped as bases, sauces, cheeses and vegetables.
- The page keeps the choices in local state, adds up the price and passes the choices to the **animated pizza** (`PizzaPreview.jsx`, drawn in SVG with no image files).
- "Add to cart" stores the choice as a custom item holding ingredient ids, so the server can price it later.

**Code:** `client/src/pages/Builder.jsx`, `client/src/components/PizzaPreview.jsx`, `client/src/components/OptionCard.jsx`.

### Cart and order summary

The cart lives in a Zustand store (`client/src/store/cartStore.js`): items, delivery or pickup, and whether the drawer is open. Prices shown in the browser are for display only. The summary page (`Checkout.jsx`) collects contact details and validates them.

### Payment and stock

This is the most sensitive part; see the diagram in [architecture.md](architecture.md).

1. **Create order.** The browser sends only ids, sizes, quantities and contact details. `orderService.buildOrder` loads real prices and stock from the database, builds the items and totals, and refuses the order if anything is out of stock. The order is saved as `pending_payment` and a Razorpay order is created for the exact total.
2. **Pay.** The Razorpay window opens (`client/src/lib/razorpay.js` loads its script).
3. **Verify.** The browser sends Razorpay's payment id and signature. The server recomputes the signature with the secret key. Only a match proceeds.
4. **Confirm.** The order is claimed with one atomic update (so a double click cannot confirm twice), stock is deducted ingredient by ingredient with conditional updates, and the status becomes `received`.
5. **Notify.** The admins receive `order:new` over Socket.io.

**Code:** `server/src/controllers/orderController.js`, `server/src/services/orderService.js`, `server/src/services/razorpay.js`, `client/src/pages/Checkout.jsx`.

### Live order tracking

- On sign-in the browser opens one Socket.io connection with its access token.
- The server puts each customer in a private room and admins in a shared room.
- When the admin presses the next-step button, the API saves the new status and emits `order:updated` to the owner. The customer's screen updates the tracker and shows a toast.
- A 30-second refresh remains as a fallback.

**Code:** `server/src/socket.js`, `server/src/controllers/adminController.js`, `client/src/lib/socket.js`, `client/src/lib/useOrderUpdates.js`, `client/src/components/OrderTracker.jsx`.

### Inventory

The admin lists all ingredients with a stock bar, a threshold marker and a status. Quick buttons add or remove 10 or 50 units using an atomic `$inc`, so they stay correct while orders are being placed. The edit form can set an exact number, change the threshold and price, and hide an item.

**Code:** `client/src/pages/admin/Inventory.jsx`, `client/src/components/admin/IngredientCard.jsx`, `IngredientModal.jsx`, `server/src/controllers/adminController.js`.

### Low-stock emails

`server/src/jobs/lowStockJob.js` runs on a schedule, builds one digest of ingredients under their threshold that were not reported recently, emails the admin, then records the report time. See [architecture.md](architecture.md) section 9.

### Order management

The admin orders screen lists paid orders with the customer's contact details, address, kitchen note and items. One button moves the order to the next status. New orders arrive live and raise a badge on the sidebar.

**Code:** `client/src/pages/admin/AdminOrders.jsx`, `client/src/components/admin/AdminOrderCard.jsx`.

### Menu management and images

The admin edits pizzas (text, tags, prices, recipe), hides or shows them and adds new ones; a live pizza preview shows the recipe. Choosing an image uploads it to Cloudinary when the form is saved; the returned link is stored on the pizza. The server checks that each recipe slot contains an ingredient of the right type.

**Code:** `client/src/pages/admin/AdminMenu.jsx`, `client/src/components/admin/PizzaModal.jsx`, `AdminPizzaCard.jsx`, `server/src/controllers/adminPizzaController.js`.

### Profile

Shows the account summary and order statistics, and lets the customer change their name and password. Changing the password starts a new session and ends the old ones.

**Code:** `client/src/pages/Profile.jsx`, `server/src/controllers/authController.js` (`updateMe`, `changePassword`).

## 3. Code map

### Frontend (`client/src`)

| Folder / file | Contents |
|---|---|
| `pages/` | `Landing`, `Dashboard`, `Builder`, `Checkout`, `Orders`, `Profile`, `ComingSoon` |
| `pages/auth/` | `Login`, `Register`, `VerifyEmail`, `VerifyLink`, `ForgotPassword`, `ResetPassword`, `AdminLogin` |
| `pages/admin/` | `Inventory`, `AdminMenu`, `AdminOrders` |
| `layouts/` | `PublicLayout`, `AuthLayout`, `DashboardLayout` (customer), `AdminLayout` |
| `components/` | `Navbar`, `Sidebar`, `Topbar`, `PizzaCard`, `CategoryTabs`, `OptionCard`, `PizzaPreview`, `CartDrawer`, `CartItemRow`, `PriceBreakdown`, `OrderTracker`, `OrderCard`, `RouteGuards`, `FullPageLoader` |
| `components/auth/` | `AuthField`, `AuthButton`, `PasswordRules` |
| `components/admin/` | `AdminSidebar`, `AdminTopbar`, `IngredientCard`, `IngredientModal`, `AdminOrderCard`, `AdminPizzaCard`, `PizzaModal` |
| `context/` | `AuthContext` |
| `store/` | `cartStore` |
| `lib/` | `api`, `apiError`, `authHelpers`, `queries`, `adminQueries`, `socket`, `razorpay`, `orderStatus`, `stock`, `theme`, `time`, `useAuthForm`, `useOrderUpdates`, `useAdminUpdates` |

### Backend (`server/src`)

| Folder / file | Contents |
|---|---|
| `config/` | `env.js` (reads and checks settings), `db.js` |
| `models/` | `User`, `Ingredient`, `Pizza`, `Order`, `Setting` |
| `routes/` | `index`, `authRoutes`, `menuRoutes`, `orderRoutes`, `adminRoutes` |
| `controllers/` | `authController`, `menuController`, `orderController`, `adminController`, `adminPizzaController` |
| `services/` | `email`, `razorpay`, `orderService` |
| `middleware/` | `auth`, `validate`, `errorHandler` |
| `validators/` | `auth`, `order`, `admin` |
| `jobs/` | `lowStockJob` |
| `scripts/` | `seed`, `seedAdmin`, `runLowStock` |
| `utils/` | `ApiError`, `asyncHandler`, `tokens` |
| root | `app.js`, `server.js`, `socket.js` |

The image upload route and its Cloudinary configuration were added separately by the developer and sit next to the admin routes.

## 4. Conventions used

- **One error format** from the API; the website turns `details` into messages under the right fields.
- **Validation twice:** in the browser for speed, on the server for safety.
- **Never trust the browser** for prices, roles or stock.
- **Hide, don't delete** pizzas and ingredients, to keep order history intact.
- **Every screen** has loading, empty and error states.
- **Names:** components in `PascalCase`, hooks start with `use`, one component per file.

## 5. How it was checked

There is no automated test suite. The work was verified step by step by hand:

- Each backend piece was tested with `curl` (login, refresh, logout, reset, order creation, signature check, status changes, stock changes, validation errors).
- Each model was exercised with a throw-away script before being used.
- The complete journeys were clicked through in the browser as customer and admin, including payment success and failure, closing the payment window, expired links and sold-out ingredients.

Adding automated tests (API tests for pricing, stock and payment, and a few browser tests for the purchase flow) is on the roadmap in [deployment.md](deployment.md).

## 6. Known limitations

| Area | Limitation |
|---|---|
| Cart | Kept in memory; refreshing the page empties it |
| Payments | No webhook yet: a customer who pays and closes the browser before confirmation is not confirmed automatically |
| Orders | Unpaid orders are not cleaned up; admin cancellation with refund and restock is not built |
| Settings | Tax, delivery fee and alert email are changed in the database, not in an admin screen |
| Sessions | One active sign-in per account |
| Notifications | The bell icon in the customer top bar is a placeholder |
| Tests | Manual verification only |
