# Setup Guide

**Version 1.0 · Last updated 22 December 2026**

How to install and run Forno on your own computer, from nothing to a working app.

---

## 1. What you need

| Requirement | Notes |
|---|---|
| **Node.js** 20 or newer | 22 LTS is recommended. Check with `node -v` |
| **npm** | Comes with Node.js |
| **A code editor** | For example VS Code |
| **MongoDB Atlas account** | Free tier is enough |
| **Razorpay account** | Used in **Test Mode** only |
| **Mailtrap account** | A free fake inbox for development emails |
| **Cloudinary account** | Stores pizza photos |

## 2. Create the online services

### 2.1 MongoDB Atlas (database)

1. Create a free **M0** cluster at mongodb.com/atlas.
2. **Database Access → Add New Database User.** Choose a username and a password made of letters and numbers only (special characters such as `@` or `#` break the connection string).
3. **Network Access → Add IP Address.** For development choose **Allow access from anywhere** (`0.0.0.0/0`), then wait until it shows *Active*. Without this step the server cannot connect.
4. **Database → Connect → Drivers.** Copy the connection string and add the database name `/forno` before the `?`:

```
mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/forno?retryWrites=true&w=majority
```

### 2.2 Razorpay (payments, test mode)

1. Sign up at razorpay.com and switch the dashboard toggle to **Test Mode**.
2. **Account & Settings → API Keys → Generate Test Key.**
3. Copy the **Key Id** (starts with `rzp_test_`) and the **Key Secret**. The secret is shown only once. Never put it in the website code or share it.

### 2.3 Mailtrap (development email)

1. Sign up at mailtrap.io and open **Email Testing → Inboxes → My Inbox**.
2. Open **SMTP Settings** and choose **Nodemailer** under integrations.
3. Note the host (`sandbox.smtp.mailtrap.io`), port (`2525`), username and password.

All emails sent by the app (verification, password reset, low-stock alerts) arrive in this inbox instead of real mailboxes.

### 2.4 Cloudinary (images)

Create an account and note the **cloud name**, **API key** and **API secret** from the dashboard.

## 3. Get the code and install

```bash
# inside the project folder
cd server
npm install

cd ../client
npm install
```

## 4. Configure the server

Copy the example file and fill it in:

```bash
cd server
cp .env.example .env
```

| Variable | Value |
|---|---|
| `NODE_ENV` | `development` |
| `PORT` | `5001` (on a Mac, port 5000 is used by AirPlay) |
| `CLIENT_URL` | `http://localhost:5173` |
| `MONGO_URI` | The Atlas connection string from step 2.1 |
| `JWT_ACCESS_SECRET` | A long random string (see below) |
| `JWT_REFRESH_SECRET` | A **different** long random string |
| `JWT_ACCESS_EXPIRES` | `15m` |
| `JWT_REFRESH_EXPIRES_DAYS` | `7` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | From Mailtrap |
| `EMAIL_FROM` | `"Forno <no-reply@forno.com>"` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Your **test** keys |
| `CLOUDINARY_*` | Cloud name, API key and API secret, named as in the upload configuration |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first admin account (password: 8+ characters, a letter and a number) |
| `LOW_STOCK_CRON` | `"*/30 * * * *"` (keep the quotes) |
| `LOW_STOCK_REPEAT_HOURS` | `24` |

Create each secret with:

```bash
node -p "require('crypto').randomBytes(48).toString('hex')"
```

Run it twice, once for each secret.

**Never share or commit `.env`.** It is excluded by `.gitignore`.

## 5. Load the starting data

From the `server` folder:

```bash
npm run seed         # 22 ingredients, 6 pizzas, default settings
npm run seed:admin   # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
```

Both can be repeated safely. The seed never resets stock levels.

## 6. Connect the website to the server

The website talks to the server through a development proxy. Make sure `client/vite.config.js` contains:

```javascript
server: {
  proxy: {
    '/api': 'http://localhost:5001',
    '/socket.io': { target: 'http://localhost:5001', ws: true },
  },
},
```

(Use the same port as `PORT` in the server settings.)

## 7. Run it

Open **two terminals**.

```bash
# Terminal 1
cd server
npm run dev
```

You should see:

```
MongoDB connected: ...forno
API running on http://localhost:5001/api/v1
Low-stock job scheduled: */30 * * * *
```

```bash
# Terminal 2
cd client
npm run dev
```

Open **http://localhost:5173**.

## 8. Check that everything works

1. `http://localhost:5001/api/v1/health` shows `{"status":"ok",...}`.
2. `http://localhost:5173/api/v1/health` shows the same (this proves the proxy works).
3. The home page loads; **Menu** shows 6 pizzas.
4. Register an account, open the verification email in Mailtrap, click the link, sign in.
5. Add a pizza, check out and pay with the test details below; the order appears in **My orders**.
6. Open `/admin/login`, sign in with the admin account, and see the order in **Orders** and reduced stock in **Inventory**.

## 9. Test payment details (Razorpay test mode)

No real money moves. In the payment window use any one of:

| Method | What to do |
|---|---|
| **UPI** | Enter `success@razorpay` to succeed, or `failure@razorpay` to fail |
| **Netbanking** | Choose any bank; on the test page press **Success** or **Failure** |
| **Card** | Razorpay's published test cards, for example `5267 3181 8797 5449` or `4386 2894 0766 0153`, any future expiry, any 3-digit CVV, then press **Success** |

Which methods appear depends on your Razorpay test account settings. If one does not work, try another.

## 10. Useful commands

**Server (`server/`)**

| Command | Purpose |
|---|---|
| `npm run dev` | Start with automatic restart on file changes |
| `npm start` | Start normally (production) |
| `npm run seed` | Load or refresh the menu and ingredients |
| `npm run seed:admin` | Create or update the admin account |
| `npm run job:stock` | Run the low-stock check once, right now |

**Client (`client/`)**

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build into `client/dist` |
| `npm run preview` | Preview the production build locally |

Note: the development server does not reload `.env`. After changing it, stop the server (Ctrl+C) and start it again.

## 11. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | The server is trying a local database. Put your Atlas connection string in `MONGO_URI` |
| `EADDRINUSE ... 5000` | The port is taken (on a Mac, AirPlay Receiver). Use `PORT=5001` and update the proxy |
| `ReplicaSetNoPrimary` or `tlsv1 alert internal error` | Your IP is not allowed in Atlas **Network Access**, the cluster is paused, or a VPN is interfering |
| `bad auth` | Wrong Atlas username or password, or special characters in the password |
| Emails fail with "Too many emails per second" | The free Mailtrap inbox allows about one email per second; wait a few seconds |
| "Too many attempts. Please try again in a few minutes." | The login rate limit; wait about 15 minutes or restart the server |
| `Payments are not configured yet` (503) | Razorpay keys missing in `.env`, or the server was not restarted after adding them |
| `Payment service is unavailable` (502) | Wrong Razorpay Key Id or Secret; use test keys |
| Payment window does not open | Check the browser console; confirm the Key Id belongs to the same Razorpay account as the secret |
| Black screen on a page | Open the browser console (F12) and read the first red error; it names the file and line |
| Signed out after 15 minutes | The server restarted or the refresh cookie was blocked; sign in again |
| Low-stock email does not arrive | Run `npm run job:stock`; check that an item is below its minimum and that `lastAlertAt` is empty or older than 24 hours |
| Cron value ignored | Keep `LOW_STOCK_CRON` in quotes in `.env` |