# Forno Setup Guide

**Version 1.0 · Last updated 22 December 2026**

This guide explains how to install Forno and run the React frontend and
Express backend locally.

## 1. Prerequisites

Install:

-   Node.js **22 LTS** (recommended for a consistent development
    environment).
-   npm (included with Node.js).
-   Git.
-   A MongoDB Atlas account and a database user.
-   A Mailtrap sandbox or another SMTP provider for account emails.
-   Razorpay test-mode API keys.
-   A Cloudinary account for menu image uploads.

Check Node.js and npm:

``` bash
node --version
npm --version
```

Use a supported Node.js release for the installed Vite version. If Vite
reports that your Node.js version is unsupported, upgrade Node.js before
troubleshooting the application.

## 2. Get the project

Clone the repository, or open the existing project directory:

``` bash
git clone <YOUR_REPOSITORY_URL>
cd forno
```

The expected top-level layout is:

``` text
forno/
├── client/
├── server/
└── docs/
```

Do not run frontend commands from the repository root. Run them from
`client/`; run backend commands from `server/`.

## 3. Configure MongoDB Atlas

1.  Create or select a MongoDB Atlas cluster.
2.  Create a database user with a strong password.
3.  Configure Atlas Network Access to allow connections from your
    development machine. For production, restrict access appropriately
    rather than leaving broad access permanently enabled.
4.  Copy the Node.js connection string.
5.  Use the database name `forno` in the URI.

Example format (replace every placeholder):

``` text
mongodb+srv://<DB_USER>:<DB_PASSWORD>@<CLUSTER_HOST>/forno?retryWrites=true&w=majority
```

If the password contains reserved URL characters, URL-encode them before
placing the password in the URI.

Forno uses MongoDB transactions for safe stock/payment operations. Use
MongoDB Atlas or another MongoDB deployment configured as a replica set;
a basic standalone MongoDB process may not support the required
transactions.

## 4. Configure the backend

From the `server/` directory:

``` bash
cd server
npm install
```

Create a local `.env` file by copying `.env.example`:

``` bash
cp .env.example .env
```

Open `server/.env` and replace all example values. Never commit `.env`.

### Backend environment variables

  ------------------------------------------------------------------------------------
  Variable                             Required by startup? Purpose
  ---------------------------- ---------------------------- --------------------------
  `PORT`                                                 No Local server port.
                                                            `env.js` defaults to
                                                            `5000` if unset.

  `NODE_ENV`                                             No Use `development` locally
                                                            and `production` when
                                                            deployed.

  `CLIENT_URL`                                           No Exact frontend origin
                                                            allowed by the backend
                                                            CORS configuration. Local
                                                            default is
                                                            `http://localhost:5173`.

  `MONGO_URI`                                       **Yes** MongoDB connection string,
                                                            with database name
                                                            `forno`.

  `JWT_ACCESS_SECRET`                               **Yes** Secret used to sign access
                                                            tokens. Generate a long,
                                                            random value.

  `JWT_REFRESH_SECRET`                              **Yes** Separate long, random
                                                            refresh-token secret.

  `JWT_ACCESS_EXPIRES`                                   No Access-token lifetime;
                                                            default `15m`.

  `JWT_REFRESH_EXPIRES_DAYS`                             No Refresh-cookie lifetime in
                                                            days; default `7`.

  `SMTP_HOST`                            For email features SMTP server hostname, such
                                                            as the Mailtrap sandbox
                                                            host.

  `SMTP_PORT`                            For email features SMTP port; example
                                                            Mailtrap sandbox port is
                                                            `2525`.

  `SMTP_USER`                            For email features SMTP username.

  `SMTP_PASS`                            For email features SMTP password.

  `EMAIL_FROM`                                           No Sender address. This is
                                                            the variable read by the
                                                            supplied `env.js`.

  `ADMIN_NAME`                            For admin seeding Name used by the admin
                                                            seed script.

  `ADMIN_EMAIL`                           For admin seeding Email used by the admin
                                                            seed script.

  `ADMIN_PASSWORD`                        For admin seeding Initial admin password.
                                                            Use a strong, unique
                                                            password.

  `ADMIN_ALERT_EMAIL`                              Optional Intended recipient for
                                                            low-stock notifications;
                                                            confirm how the current
                                                            settings/alert code uses
                                                            it.

  `RAZORPAY_KEY_ID`                             For payment Razorpay key ID. Use test
                                                            keys during development.

  `RAZORPAY_KEY_SECRET`                         For payment Razorpay secret.
                                                            Server-side only; never
                                                            expose it in frontend
                                                            variables.

  `LOW_STOCK_CRON`                                       No Cron expression; default
                                                            `*/30 * * * *` (every 30
                                                            minutes).

  `LOW_STOCK_REPEAT_HOURS`                               No Repeat-alert interval;
                                                            default `24`.

  `CLOUDINARY_CLOUD_NAME`                  For image upload Cloudinary cloud name.

  `CLOUDINARY_API_KEY`                     For image upload Cloudinary API key.

  `CLOUDINARY_API_SECRET`                  For image upload Cloudinary API secret.
  ------------------------------------------------------------------------------------

The supplied `env.js` refuses to start unless `MONGO_URI`,
`JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are set. Other integrations
may fail or be unavailable until their own credentials are configured.

### Correct the supplied `.env.example` before using it

The provided example contains a duplicated assignment:

``` dotenv
MONGO_URI=MONGO_URI=mongodb+srv://...
```

It must be a single assignment:

``` dotenv
MONGO_URI=mongodb+srv://<DB_USER>:<DB_PASSWORD>@<CLUSTER_HOST>/forno?retryWrites=true&w=majority
```

The supplied `env.js` reads `EMAIL_FROM`, not `MAIL_FROM`. Use:

``` dotenv
EMAIL_FROM="Forno <no-reply@example.com>"
```

The sample `PORT=5001` is valid if you want to use port 5001 locally. If
you leave it unset, the supplied `env.js` defaults to 5000. Keep the
frontend API configuration in sync with the port actually used by the
backend.

The sample `.env.example` includes `RAZORPAY_WEBHOOK_SECRET`, but the
supplied `env.js` does not read it. The documented implementation
currently has no Razorpay webhook handler. Do not treat webhook
processing as configured or implemented just because the variable
appears in the example.

Generate strong, different JWT secrets. For example, on macOS/Linux:

``` bash
openssl rand -hex 32
```

Run it twice, once for each JWT secret.

## 5. Seed the database

With the backend `.env` configured, run:

``` bash
npm run seed
```

This seeds the initial menu and ingredient data. The project
documentation says this script can be run repeatedly and does not reset
existing stock.

Create the admin account:

``` bash
npm run seed:admin
```

The admin seed script reads the admin values from the backend
environment. Keep the initial admin password private and change it from
the sample value before running the script.

Do not run seed commands against a production database unless you have
confirmed the target database and understand the script's effects.

## 6. Start the backend

From `server/`:

``` bash
npm run dev
```

The backend uses Nodemon for development. The server should connect to
MongoDB and listen on the configured port.

Check the health endpoint in a browser or API client:

``` text
http://localhost:5000/health
```

If you configured `PORT=5001`, use `http://localhost:5001/health`
instead. A successful response contains a status of `ok`.

## 7. Configure and start the frontend

Open a second terminal:

``` bash
cd forno/client
npm install
```

The frontend uses Vite. Start it with:

``` bash
npm run dev
```

Vite normally serves the local application at:

``` text
http://localhost:5173
```

### Frontend API URL

The exact frontend API environment-variable name must match the code in
`client/src/lib/api.js` and `client/src/lib/socket.js`. Check those
files before creating a frontend `.env` file or setting a Vercel
variable.

If the code reads a Vite variable, it must use the `VITE_` prefix (for
example, `VITE_API_URL`). Do not assume that example name is active
until you confirm the source code. Vite variables are embedded into
browser code, so never put secrets in them.

If the frontend currently hard-codes a localhost API URL, update the API
and Socket.io URL configuration to use one shared environment setting
before deployment.

## 8. Test the local application

1.  Open `http://localhost:5173`.
2.  Register a customer using an email address you can access.
3.  Open the verification email from the configured SMTP inbox and
    follow the link.
4.  Sign in as the customer.
5.  Browse the menu and try the custom pizza builder.
6.  Add an item to the cart and review checkout.
7.  Use Razorpay test mode only. Do not use real card or bank details.
8.  Open `/admin/login` and sign in using the seeded admin account.
9.  Check inventory, menu management and order management.
10. Move a paid test order through its next status and confirm that the
    customer order screen updates.

For the complete customer and admin workflow, see
[user-guide.md](user-guide.md).

## 9. Useful backend commands

Run these from `server/`:

  Command                Purpose
  ---------------------- ----------------------------------
  `npm run dev`          Start backend with Nodemon
  `npm start`            Start backend normally
  `npm run seed`         Seed menu and ingredient data
  `npm run seed:admin`   Create the admin account
  `npm run job:stock`    Run the low-stock check manually

Run these from `client/`:

  Command             Purpose
  ------------------- -------------------------------------------------
  `npm run dev`       Start Vite development server
  `npm run build`     Create the production frontend build in `dist/`
  `npm run preview`   Preview the production build locally
  `npm run lint`      Run Oxlint

## 10. Common setup problems

  -----------------------------------------------------------------------
  Problem                             What to check
  ----------------------------------- -----------------------------------
  `Missing environment variables`     Confirm the backend `.env` exists
                                      and contains `MONGO_URI`,
                                      `JWT_ACCESS_SECRET` and
                                      `JWT_REFRESH_SECRET`.

  MongoDB connection fails            Check the URI, database
                                      user/password, Atlas Network Access
                                      and URL-encoded password
                                      characters.

  Transaction/replica-set error       Use an Atlas cluster or a MongoDB
                                      replica-set deployment.

  Email is not received               Check SMTP host, port, username,
                                      password, sender setting
                                      (`EMAIL_FROM`) and the provider's
                                      sandbox restrictions.

  Frontend cannot reach API           Check the backend port and the API
                                      base URL in
                                      `client/src/lib/api.js`.

  Login/refresh fails across origins  Check CORS credentials, cookie
                                      domain, `SameSite` and `Secure`
                                      settings. Production frontend and
                                      backend are on different origins.

  Razorpay checkout does not open     Check the test key ID in the
                                      frontend configuration and both
                                      Razorpay keys on the server. Never
                                      place the secret in the frontend.

  Pizza images do not upload          Check all three Cloudinary values
                                      and the backend upload route.

  Admin login fails                   Run `npm run seed:admin` against
                                      the intended database and confirm
                                      the admin email/password
                                      environment values.
  -----------------------------------------------------------------------

## 11. Security reminders

-   Never commit `.env`, database credentials, JWT secrets, SMTP
    passwords, Razorpay secrets or Cloudinary secrets.
-   Never use `VITE_` variables for private credentials.
-   Use test payment keys while developing.
-   Use a unique, strong admin password.
-   Do not share production database access with untrusted people.
-   Back up production data before running seed or maintenance scripts.

For hosting instructions, continue with [deployment.md](deployment.md).
