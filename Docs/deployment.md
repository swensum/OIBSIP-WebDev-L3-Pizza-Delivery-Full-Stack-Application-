# Deployment, Operations and Roadmap

**Version 1.0 · Last updated 22 December 2026**

How to put Forno online, what to check before going live, how to run it day to day, and what is planned next.

---

## 1. Development vs production

| | Development | Production |
|---|---|---|
| Website | Vite dev server on port 5173 | Built files (`client/dist`) |
| API | `npm run dev` on port 5001 | `npm start` |
| Website to API | Dev proxy | Same address (recommended) |
| `NODE_ENV` | `development` | `production` |
| Cookies | Plain HTTP is fine | HTTPS required (secure cookie) |
| Email | Mailtrap sandbox | A real email provider |
| Razorpay | Test keys | Live keys (after account verification) |
| Database | Atlas, open network access | Atlas, restricted access, backups |

## 2. Recommended setup: one server for everything

The simplest and most reliable production setup is **one Node.js service** that serves both the API and the built website from the same address. Then cookies, CORS and WebSockets work without extra configuration.

### 2.1 Changes to make before deploying

These changes are only needed in production. Local development works without them. Apply them in `server/src/app.js`.

**Imports (top of the file):**

```javascript
import path from 'path'
import { fileURLToPath } from 'url'
```

**Behind a hosting proxy, and a security policy that allows Razorpay, Cloudinary images and the fonts.** Replace the plain `helmet()` line with:

```javascript
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.set('trust proxy', 1) // the host's proxy sits in front of the app

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://*.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
      },
    },
    // Razorpay opens helper windows (3-D Secure, UPI apps)
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }),
)
```

**Serve the built website.** After `app.use('/api/v1', routes)` and before `app.use(notFound)`:

```javascript
if (env.isProd) {
  const dist = path.resolve(__dirname, '../../client/dist')
  app.use(express.static(dist))
  app.get(/^\/(?!api\/|socket\.io\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')))
}
```

If something is blocked after deploying (the payment window, an image, a font), open the browser console. A "Content Security Policy" message names the blocked address; add it to the matching line above.

### 2.2 Hosting steps (any Node host, for example Render or Railway)

| Setting | Value |
|---|---|
| Build command | `cd client && npm ci && npm run build && cd ../server && npm ci` |
| Start command | `cd server && npm start` |
| Environment variables | Everything in `server/.env.example`, with the production values below |
| Plan | An **always-on** plan (the low-stock job runs inside the server and cannot run while the host has put the app to sleep) |

**Production values**

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `CLIENT_URL` | The public `https://` address of the site (used in email links and CORS) |
| `PORT` | Leave to the host (it usually sets it) |
| `MONGO_URI` | Atlas connection string |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | **New** long random values, different from development |
| `SMTP_*`, `EMAIL_FROM` | Real email provider |
| `RAZORPAY_*` | Live keys when going live |
| `CLOUDINARY_*` | Cloudinary credentials |
| `ADMIN_*` | Used once to create the admin |

Use HTTPS (the host normally provides it). Do not test the production build over plain `http://localhost`: the secure cookie expects HTTPS, so sign-in appears broken even though the app is fine.

### 2.3 Hosting the website and API separately

Possible, but needs extra care:

- Build the website with `VITE_API_URL` and `VITE_SOCKET_URL` pointing at the API address.
- The API must allow the website address in CORS (`CLIENT_URL`) and credentials.
- If the two addresses are on **different sites** (different registrable domains), the refresh cookie must be `SameSite=None; Secure`, which needs a small change in `server/src/utils/tokens.js`. Using subdomains of one domain (for example `app.example.com` and `api.example.com`) avoids this.

## 3. Launch checklist

**Security and accounts**
- [ ] `NODE_ENV=production`.
- [ ] New JWT secrets (not the development ones).
- [ ] `npm run seed` and `npm run seed:admin` run once against the production database.
- [ ] **Admin password changed** to a strong, private one.
- [ ] Test users, test orders and test ingredients removed from the production database.
- [ ] `.env` is not in the code repository.

**Database**
- [ ] Atlas Network Access: hosts with changing addresses need `0.0.0.0/0`; then use a long unique database password. Use fixed addresses if the host offers them.
- [ ] Backups: the free tier has no automatic backups. Export regularly (`mongodump`) or upgrade before taking real orders.

**Email**
- [ ] Mailtrap replaced by a real provider (only the `SMTP_*` and `EMAIL_FROM` values change). The sender address or domain must be verified with the provider.
- [ ] A verification email and a password reset email tested to a real inbox.

**Payments**
- [ ] Razorpay account verification completed; live keys installed.
- [ ] A small real payment made and then refunded.
- [ ] Razorpay **webhook** added (see roadmap) before taking real money.

**Service**
- [ ] Always-on hosting plan (so the low-stock job runs).
- [ ] HTTPS address in `CLIENT_URL`.
- [ ] `/api/v1/health` added to the host's health check.
- [ ] Complete order journey tested on the live address, on a phone as well.

## 4. Day-to-day operations

| Task | How |
|---|---|
| Restock | Admin → Inventory, quick buttons or **Edit** for an exact number |
| Change prices | Admin → Menu (pizzas), Admin → Inventory (ingredient prices for custom pizzas) |
| Hide something | The switch on its card |
| Change tax or delivery fee | Edit the `settings` document in Atlas |
| Send low-stock emails to another address | Set `alertEmail` in the `settings` document |
| Run the stock check now | `npm run job:stock` in the `server` folder |
| Add or reset an admin | Set `ADMIN_EMAIL` / `ADMIN_PASSWORD` and run `npm run seed:admin` |
| See errors | The host's log viewer (the server logs failed emails, payment and refund problems) |
| Refund a payment | Razorpay dashboard |

## 5. Known limitations

| Area | Limitation | Effect |
|---|---|---|
| Payments | No Razorpay webhook | A customer who pays and closes the browser before confirmation is charged but not confirmed |
| Orders | Unpaid orders are not cleaned up | They stay hidden in the database |
| Orders | No admin cancel with refund and restock | Handle by refunding in Razorpay for now |
| Settings | No admin screen for tax, delivery fee, alert email | Edit in the database |
| Cart | Kept in the browser's memory | A page refresh empties it |
| Sessions | One active sign-in per account | Signing in elsewhere signs out the older session |
| Notifications | Bell icon in the customer top bar is a placeholder | No effect |
| Testing | No automated tests | Verified manually and with curl |

## 6. Roadmap

Ordered by importance for a real launch.

| Priority | Item | Why | Size |
|---|---|---|---|
| 1 | **Razorpay webhook** (`order.paid`) | Confirms orders even when the browser closes; essential before real money | Medium |
| 2 | **Automated tests** (pricing, stock, payment, order flow) | Safe changes in the future | Medium |
| 3 | **Admin cancel with refund and restock** | Complete order handling | Medium |
| 4 | **Abandoned-order cleanup job** | Keeps the database tidy | Small |
| 5 | **Settings screen** (tax, delivery fee, alert email) | Owner independence | Small |
| 6 | **Status emails or SMS to the customer** | Customers who leave the page still get updates | Small to medium |
| 7 | **Keep the cart across page refreshes** | Convenience | Small |
| 8 | **Discount coupons** (the order already has a discount field) | Marketing | Medium |
| 9 | **Several sign-ins per account** | Phone and laptop at the same time | Medium |
| 10 | **Reports** (sales by day, popular pizzas) | Business insight | Medium |
| 11 | **Delivery tracking on a map**, multiple branches | Growth | Large |