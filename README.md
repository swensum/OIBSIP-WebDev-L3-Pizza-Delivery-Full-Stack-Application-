# Forno: Pizza Delivery Full-Stack Platform

React + Node/Express + MongoDB + Razorpay (test mode). Phase 1 (Foundation) is complete.

## Prerequisites

- Node.js 20+ and npm
- MongoDB with transactions: a free **MongoDB Atlas** cluster (recommended) or a local replica set
- A Razorpay account in **test mode** (Dashboard > Settings > API Keys)
- An SMTP inbox for emails: Mailtrap (easiest for development), Brevo, or Gmail with an app password

## Setup

### 1. Server

```bash
cd server
npm install
cp .env.example .env     # then fill in the values below
npm run seed             # creates the admin account, inventory, menu pizzas, settings
npm run dev              # API on http://localhost:5000
```

Required values in `server/.env`:

| Variable | What to put |
| --- | --- |
| MONGO_URI | Your Atlas connection string (add the database name, e.g. `/forno`) |
| JWT_ACCESS_SECRET, JWT_REFRESH_SECRET | Two different long random strings |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS | From Mailtrap or your mail provider (if SMTP_HOST is empty, emails print to the console) |
| ADMIN_EMAIL, ADMIN_PASSWORD | The admin login the seed script creates |
| ADMIN_ALERT_EMAIL | Inbox that receives low-stock alerts |
| RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET | Test keys from the Razorpay dashboard |

Generate a secret quickly: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Check it works: open http://localhost:5000/api/v1/health and you should see `{"success":true,"data":{"status":"ok",...}}`.

### 2. Client

```bash
cd client
npm install
cp .env.example .env     # add VITE_RAZORPAY_KEY_ID (the public test key id)
npm run dev              # app on http://localhost:5173
```

The Vite dev server proxies `/api` and `/socket.io` to the server, so no CORS setup is needed locally.

## What exists now (Phase 1)

- Server: Express app with security middleware (helmet, CORS, rate limit, NoSQL-operator sanitising), central error handler, Mongoose models (User, InventoryItem, Pizza, Order, Setting), mailer, Razorpay client, Socket.IO attached, seed script.
- Client: Vite + React, Tailwind theme tokens (dark and light), router, landing page, navbar with theme toggle, API and socket helpers.
- Seed data: 5 bases, 5 sauces, 5 cheeses, 8 vegetables (threshold 20 each), 6 menu pizzas, 1 admin.

## Build plan

1. **Foundation** (done)
2. Auth: register + email verification, login (JWT), forgot password, separate admin login
3. Menu and the 4-step pizza builder
4. Orders and Razorpay payment, atomic stock decrement
5. Real-time tracking, order management, inventory dashboard, node-cron low-stock emails
6. Polish, analytics, tests, deployment

## Scripts

| Where | Command | Purpose |
| --- | --- | --- |
| server | `npm run dev` | API with auto-reload |
| server | `npm run seed` | Safe to re-run; never resets existing stock |
| client | `npm run dev` | Vite dev server |
| client | `npm run build` | Production build |
