# Forno: Pizza Delivery Platform

A full-stack pizza ordering and inventory management app with separate customer and admin areas, a custom pizza builder, Razorpay payments (test mode), live order tracking and automatic low-stock email alerts.

## Features

**Customers**
- Registration with email verification, JWT login, forgot / reset password
- Dashboard with the pizza menu (filters, search, sizes, sold-out state)
- Custom pizza builder: base (5), sauce (5), cheese, vegetables (multi-select) with a live animated preview
- Cart, order summary and Razorpay checkout (test mode)
- Live order status: Order Received → In Kitchen → Sent to Delivery
- Profile page (change name and password)

**Admin** (separate login at `/admin/login`, never reachable from registration)
- Inventory dashboard for bases, sauces, cheeses and vegetables
- Stock is deducted automatically with every paid order; manual stock update, thresholds, hide / show
- Scheduled low-stock email to the admin (node-cron)
- Order management: live incoming orders, one-click status updates (the customer sees them instantly)
- Menu management: edit house pizzas, prices, tags, recipes and images

## Tech stack

React 19 + Vite, Tailwind CSS 4, Framer Motion, TanStack Query, Zustand · Node.js + Express · MongoDB Atlas (Mongoose) · Socket.io · Razorpay · Nodemailer · node-cron · Cloudinary

## Project structure

```
forno/
├── client/   React app (src/pages, components, layouts, store, lib)
└── server/   Express API (src/controllers, models, routes, services, jobs, scripts)
```

## Prerequisites

- Node.js 20 or newer (22 LTS recommended)
- A MongoDB Atlas cluster (free tier is fine) with your IP allowed under Network Access
- A Razorpay account in **Test Mode** (API keys)
- A Mailtrap account (sandbox inbox) for development emails
- A Cloudinary account for pizza images

## Setup

```bash
# 1. Server
cd server
npm install
cp .env.example .env        # then fill in the values (see below)
npm run seed                # menu + ingredients + settings
npm run seed:admin          # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                 # http://localhost:5001/api/v1/health

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api` and `/socket.io` to the API (port 5001, see `client/vite.config.js`).


## Trying it out

**Customer flow**
1. Register at `/register`, open the verification email in your Mailtrap inbox and click the link.
2. Sign in, add pizzas or build a custom one, open the cart and go to checkout.
3. Pay with Razorpay test details: UPI `success@razorpay`, or Netbanking and press **Success**. (`failure@razorpay` tests a failed payment.)
4. The order appears under **My orders** as *Order Received*.

**Admin flow**
1. Sign in at `/admin/login` with the admin credentials.
2. **Orders:** move the order to *In Kitchen*, *Sent to Delivery*, *Delivered*. The customer's tracker updates instantly.
3. **Inventory:** stock dropped for each ingredient in the order. Set an item below its minimum.
4. Run `npm run job:stock` (or wait for the schedule): the low-stock email arrives in Mailtrap.

## Scheduled job

`server/src/jobs/lowStockJob.js` runs on `LOW_STOCK_CRON` (default every 30 minutes). It emails one digest of all items below their minimum. An item is reported once, then again only after it is restocked and drops again, or after `LOW_STOCK_REPEAT_HOURS`.

## API overview (base `/api/v1`)

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/verify-email`, `/auth/resend-verification`, `/auth/login`, `/auth/admin/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password/:token` (GET checks, POST sets), `/auth/change-password`; `GET` and `PATCH /auth/me` |
| Menu (public) | `GET /pizzas`, `GET /ingredients` |
| Orders (customer) | `POST /orders`, `POST /orders/verify`, `GET /orders/mine` |
| Admin | `GET`/`POST /admin/ingredients`, `PATCH /admin/ingredients/:id`, `GET`/`POST /admin/pizzas`, `PATCH /admin/pizzas/:id`, `GET /admin/orders`, `PATCH /admin/orders/:orderNumber/status` |

**Live events (Socket.io):** `order:updated` (to the customer who owns the order), `order:new` and `order:updated` (to admins).

## Security notes

- Prices are always recalculated on the server; the browser only sends ids, sizes and quantities.
- Payment signatures are verified server-side before any stock is deducted or any order is confirmed.
- Passwords are hashed with bcrypt; verification and reset tokens are stored only as hashes.
- The access token lives in memory; the refresh token is an httpOnly cookie.
- Admin accounts are created only by the seed script, never by registration.

## Deployment

See the checklist in the project handover notes: build the client (`npm run build`), set `NODE_ENV=production`, and the server serves the built site and the API from one address.

## Troubleshooting

- **Port 5000 in use on macOS:** AirPlay Receiver uses it. The app defaults to 5001.
- **`ReplicaSetNoPrimary` / TLS error to Atlas:** your IP is not in Atlas Network Access, the cluster is paused, or a VPN is interfering.
- **Mailtrap "too many emails per second":** the free sandbox allows about one email per second.
- **Cron expression in `.env`:** keep it in quotes.

## Known limitations

- Orders cancelled by an admin are not yet refunded automatically.
- A customer who pays and closes the tab before confirmation relies on a Razorpay webhook (not yet added) to be confirmed.
- Only the most recent sign-in per account stays signed in.