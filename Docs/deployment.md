# Forno Deployment Guide

**Version 1.0 · Last updated 22 December 2026**

This guide describes the recommended hosting layout for Forno:

-   **Frontend:** Vercel (React + Vite).
-   **Backend:** Render (Node.js + Express web service).
-   **Database:** MongoDB Atlas.
-   **Pizza images:** Cloudinary.
-   **Payments:** Razorpay (test mode until live-payment approval and
    production readiness).
-   **Email:** A production SMTP/email provider; Mailtrap sandbox is for
    development testing.

The frontend and backend are separate services. The backend must remain
a persistent Node.js process because it handles the REST API, Socket.io
connections and the scheduled low-stock job.

## 1. Hosting recommendation

### Why Render for the backend?

Render supports long-running Node.js web services and WebSocket
connections, which fit Forno's Express and Socket.io architecture. Its
free web services spin down after 15 minutes without inbound traffic and
take time to wake. A sleeping backend can make the first customer
request slow and interrupts the reliability expected from an
always-available ordering service.

Render currently lists paid web services starting at approximately
**US\$7/month** for its smallest always-on instance; prices can change,
so check the current pricing before choosing a plan. Free service is
suitable for a demonstration or preview, not a real restaurant launch.

-   Render free-service limitations: https://render.com/docs/free
-   Render Node.js hosting and current pricing:
    https://render.com/hosting/nodejs
-   Render pricing: https://render.com/pricing

Railway is a reasonable alternative, but its Hobby plan has a US\$5
monthly minimum usage charge and usage can exceed that amount. For a
first deployment with a straightforward Git-connected Express service,
Render is the recommended path.

-   Railway pricing: https://railway.com/pricing

## 2. Before deployment

Complete these checks first:

-   [ ] The project is pushed to a Git repository.
-   [ ] `client/` and `server/` install independently.
-   [ ] `cd client && npm run build` completes successfully.
-   [ ] The backend starts with production environment variables.
-   [ ] `GET /health` returns `{ "status": "ok", ... }`.
-   [ ] MongoDB Atlas is configured for the production backend.
-   [ ] The production email provider is configured and can deliver
    verification/reset emails.
-   [ ] Cloudinary credentials are ready.
-   [ ] Razorpay is still in test mode for the initial public demo.
-   [ ] Frontend API and Socket.io URL configuration is
    environment-based rather than hard-coded to localhost.
-   [ ] Cookie settings support the production frontend/backend origin
    arrangement.
-   [ ] The admin account is created securely in the production
    database.
-   [ ] A backup/restore plan exists for the production database.

## 3. Deploy the backend to Render

### Create the web service

1.  Push the Forno repository to GitHub.
2.  Sign in to Render and choose **New → Web Service**.
3.  Connect the repository.
4.  Set the **Root Directory** to `server`.
5.  Select the Node runtime.
6.  Use the following commands:

Build command:

``` bash
npm install
```

Start command:

``` bash
npm start
```

The server package defines `npm start` as `node src/server.js`.

7.  Choose a paid always-on instance for a real production service. A
    free instance can be used temporarily for testing, with the
    documented cold-start and availability limitations.
8.  Create the service and wait for the first deployment to finish.

Render provides a public service URL similar to:

``` text
https://<your-service-name>.onrender.com
```

Use the actual URL shown in the Render dashboard. Do not copy the
example URL literally.

### Add backend environment variables

In the Render service's environment-variable settings, add the values
from the production environment. Do not upload or commit the local
`.env` file.

  ------------------------------------------------------------------------------
  Variable                            Production value
  ----------------------------------- ------------------------------------------
  `NODE_ENV`                          `production`

  `CLIENT_URL`                        Exact Vercel production origin,
                                      e.g. `https://<your-project>.vercel.app`

  `MONGO_URI`                         Production MongoDB Atlas URI for the
                                      `forno` database

  `JWT_ACCESS_SECRET`                 New, strong production-only secret

  `JWT_REFRESH_SECRET`                A different, strong production-only secret

  `JWT_ACCESS_EXPIRES`                `15m` unless deliberately changed

  `JWT_REFRESH_EXPIRES_DAYS`          `7` unless deliberately changed

  `SMTP_HOST`                         Production email provider's SMTP host

  `SMTP_PORT`                         Provider's SMTP port

  `SMTP_USER`                         Production SMTP username

  `SMTP_PASS`                         Production SMTP password

  `EMAIL_FROM`                        Verified sender address; this is the name
                                      read by the supplied `env.js`

  `ADMIN_NAME`                        Production admin display name

  `ADMIN_EMAIL`                       Admin email address

  `ADMIN_PASSWORD`                    Strong one-time initial password for
                                      seeding

  `ADMIN_ALERT_EMAIL`                 Intended low-stock alert recipient, if
                                      used by the current alert implementation

  `RAZORPAY_KEY_ID`                   Test key ID for the demo phase

  `RAZORPAY_KEY_SECRET`               Test secret for the demo phase

  `LOW_STOCK_CRON`                    `*/30 * * * *`

  `LOW_STOCK_REPEAT_HOURS`            `24`

  `CLOUDINARY_CLOUD_NAME`             Cloudinary cloud name

  `CLOUDINARY_API_KEY`                Cloudinary API key

  `CLOUDINARY_API_SECRET`             Cloudinary API secret
  ------------------------------------------------------------------------------

Render supplies the `PORT` environment variable for web services. The
supplied backend reads `process.env.PORT` and falls back to `5000`, so
do not hard-code a production port.

**Important configuration checks:**

-   The backend's supplied `env.js` reads `EMAIL_FROM`, not `MAIL_FROM`.
-   The supplied `env.js` currently reads the Razorpay key ID and secret
    but does not read `RAZORPAY_WEBHOOK_SECRET`.
-   Do not configure `CLIENT_URL` with a trailing path such as `/app`;
    it should be the frontend origin.
-   Use new production JWT secrets, not the values from a developer's
    laptop.
-   Confirm the cookie options in the authentication controller support
    cross-origin production requests. When frontend and backend use
    different sites, the refresh cookie generally needs
    `SameSite=None; Secure`, and the frontend requests must send
    credentials. Verify the actual implementation before launch.

### Check the backend

After deployment, open:

``` text
https://<your-service-name>.onrender.com/health
```

The response should report `"status": "ok"`. Also inspect Render logs
for successful MongoDB connection and startup without missing-variable
errors.

## 4. Configure MongoDB Atlas for production

1.  Use a production database user with only the permissions the
    application needs.
2.  Set the production `MONGO_URI` in Render.
3.  Configure Atlas Network Access so the deployed backend can connect.
    Avoid leaving unrestricted access enabled unless you have
    deliberately accepted that risk.
4.  Confirm the production database is a replica set because Forno uses
    transactions for order/stock operations.
5.  Keep production and development databases separate.
6.  Enable backups appropriate to the business's recovery needs.

Do not run the development seed script against a database containing
real customer or order data without reviewing the script and taking a
backup.

## 5. Seed production data and admin account

Run the seed scripts against the production database only after checking
that the Render environment points to the correct database.

The scripts can be run from a local terminal using the production
environment values, or through a controlled one-off command/job in the
hosting environment:

``` bash
npm run seed
npm run seed:admin
```

Use the same backend code version as the deployed service. Do not paste
production credentials into a public terminal, chat, issue or
repository.

The seed script is documented as safe to rerun for menu data and does
not reset existing stock. Still, verify the script's behavior before
using it against live data.

After the admin account has been created, remove or rotate the one-time
`ADMIN_PASSWORD` value where practical and store credentials in a
password manager. Confirm whether the seed script updates an existing
admin or only creates one before rerunning it.

## 6. Deploy the frontend to Vercel

1.  Sign in to Vercel.
2.  Import the Forno Git repository.
3.  Set the **Root Directory** to `client`.
4.  Set the framework preset to Vite (or allow Vercel to detect it).
5.  Set the build command to:

``` bash
npm run build
```

6.  Set the output directory to:

``` text
dist
```

7.  Add the frontend environment variable used by the actual source code
    for the backend API base URL. Inspect `client/src/lib/api.js` and
    `client/src/lib/socket.js` first; use the exact variable name those
    files read. Do not assume a variable name from this guide.
8.  Set that variable to the deployed Render service URL, with the path
    format expected by the API client.
9.  Deploy.

Vite exposes variables prefixed with `VITE_` to the browser bundle. Only
public configuration, such as an API base URL or Razorpay public key ID,
belongs there. Never put `RAZORPAY_KEY_SECRET`, MongoDB credentials, JWT
secrets, SMTP passwords or Cloudinary API secrets in Vercel.

Vercel Vite guide: https://vercel.com/docs/frameworks/frontend/vite

Vercel environment variables:
https://vercel.com/docs/environment-variables

If Vercel environment variables change, trigger a new deployment so the
build receives the updated values.

## 7. Configure CORS, cookies and Socket.io

Forno uses both HTTP requests and Socket.io. Confirm all of the
following after both services are deployed:

-   Backend `CLIENT_URL` exactly matches the Vercel origin, including
    `https://` and without a trailing slash.
-   Express CORS allows that origin and credentials.
-   Axios sends credentials for refresh-cookie requests.
-   Refresh-cookie settings are appropriate for cross-site HTTPS
    requests.
-   Socket.io server CORS allows the Vercel origin.
-   The frontend Socket.io client connects to the deployed backend URL,
    not localhost.
-   The browser console and Network panel show no CORS or cookie
    rejection errors.

A successful `/health` request alone does not prove authentication
cookies or Socket.io work. Test login, refresh after a page reload and a
live order status update in the deployed browser.

## 8. Email, images and payments

### Email

Mailtrap sandbox is intended for development testing. Before real
customer use, configure a production email provider and a verified
sender/domain. Test:

-   New-account verification.
-   Resending verification.
-   Password-reset email.
-   Low-stock alert email.

### Cloudinary

Set all three Cloudinary values on the backend. Upload a test pizza
image through the admin menu screen and confirm that the returned image
URL loads publicly. Do not store Cloudinary secrets in frontend
variables.

### Razorpay

The documented application currently uses Razorpay **test mode**. Test
payments do not represent real customer payments.

Before accepting real money:

-   Complete Razorpay's required merchant onboarding and enable live
    payments.
-   Replace test credentials with live credentials only on the backend,
    and use the live public key ID in the frontend where required.
-   Implement and verify a server-side Razorpay webhook before launch.
    The current documented implementation does not have webhook-based
    recovery if a customer pays and closes the browser before the
    browser confirmation reaches Forno.
-   Test payment success, failure, cancellation, duplicate confirmation
    and stock-race scenarios.
-   Review refund handling and reconciliation.

Do not describe the application as production-ready for real payments
until the webhook and payment recovery gap is resolved.

## 9. Scheduled low-stock job

The low-stock job is scheduled inside the Express server process using
`node-cron`. The default schedule is every 30 minutes (`*/30 * * * *`).

This means the job runs only while the backend process is alive. A free
Render service can spin down after inactivity, so the scheduled job is
not reliable on that plan. Use an always-on backend instance for the
current in-process scheduler.

Do not create a second external schedule that runs the same job unless
the application is changed to avoid duplicate execution. The project
also provides a manual command:

``` bash
npm run job:stock
```

Run it from the backend project directory when performing a controlled
manual check.

## 10. Production launch checklist

### Application

-   [ ] Landing page and customer routes load from the Vercel domain.
-   [ ] Refreshing nested routes does not produce a 404.
-   [ ] API requests use the deployed backend URL.
-   [ ] `/health` is reachable.
-   [ ] CORS and refresh-cookie behavior work in a real browser.
-   [ ] Socket.io connects and receives order events.
-   [ ] Mobile and desktop layouts have been checked.

### Accounts and email

-   [ ] Customer registration and email verification work.
-   [ ] Unverified customers cannot sign in.
-   [ ] Login, refresh, logout and password reset work.
-   [ ] Admin login works and customer accounts cannot access admin
    routes.
-   [ ] Production emails arrive and use the correct sender.

### Menu, stock and orders

-   [ ] Production seed data has been checked.
-   [ ] Admin can add/edit/hide menu items.
-   [ ] Admin can upload images.
-   [ ] Admin can update stock and thresholds.
-   [ ] Sold-out items cannot be purchased.
-   [ ] Prices and totals are calculated by the server.
-   [ ] Stock is deducted only after payment verification.
-   [ ] Customer and admin order views update correctly.
-   [ ] Low-stock alert email and scheduler have been tested.

### Payments and operations

-   [ ] Test-mode payment flow has been tested end to end.
-   [ ] Live payment is disabled until webhook recovery and merchant
    approval are complete.
-   [ ] Database backup and restore process is documented and tested.
-   [ ] Logs do not expose secrets, tokens or sensitive customer
    information.
-   [ ] Admin credentials are strong and stored securely.
-   [ ] Monitoring and an incident contact are defined.

## 11. Known limitations in Version 1.0

These are known gaps, not features that should be assumed to exist:

  -----------------------------------------------------------------------
  Area                    Current limitation      Why it matters
  ----------------------- ----------------------- -----------------------
  Cart                    Cart is held in memory  Customers may need to
                          and is lost when the    rebuild their cart.
                          page is refreshed.      

  Payment recovery        No Razorpay webhook is  A customer who pays but
                          implemented.            closes the browser
                                                  before confirmation may
                                                  not have the order
                                                  confirmed
                                                  automatically.

  Unpaid orders           Pending unpaid orders   Stale pending records
                          are not automatically   can remain in the
                          cleaned up.             database.

  Cancellation/refunds    Admin cancellation with Staff need a documented
                          automatic refund and    manual process until
                          stock restoration is    this exists.
                          not implemented.        

  Settings                Tax, delivery fee and   Changes require a
                          alert email are stored  controlled database
                          in the database; there  update.
                          is no settings screen   
                          in the admin UI.        

  Sessions                One active sign-in per  A new login can
                          account.                invalidate the earlier
                                                  session.

  Customer notifications  The customer top-bar    Do not promise a
                          notification bell is a  complete notification
                          placeholder.            centre.

  Automated tests         Verification has been   Regressions may not be
                          manual; there is no     caught automatically.
                          automated test suite.   
  -----------------------------------------------------------------------

## 12. Prioritised roadmap

### Priority 0 --- Before real-money launch

1.  Implement Razorpay webhook verification and reliable payment
    reconciliation.
2.  Add an explicit recovery process for paid-but-unconfirmed orders.
3.  Verify refund and stock-restoration behavior, including admin
    cancellation.
4.  Confirm production cookie, CORS and Socket.io behavior across the
    deployed domains.
5.  Replace sandbox email with a production email provider and test
    deliverability.
6.  Add backups, monitoring and an operational incident procedure.

### Priority 1 --- Reliability and customer experience

1.  Persist the cart across refreshes and sessions.
2.  Automatically expire or clean up stale unpaid orders safely.
3.  Add automated backend tests for pricing, stock, authentication and
    payment verification.
4.  Add browser tests for registration, checkout and order tracking.
5.  Replace the customer notification placeholder with a working
    notification experience.
6.  Add an admin settings screen for tax, delivery fee and alert email.

### Priority 2 --- Further improvements

1.  Add reporting for sales, popular pizzas and stock usage.
2.  Improve order search and filtering for busy service periods.
3.  Add more detailed audit history for admin stock and menu changes.
4.  Review performance, accessibility and security as real usage grows.

## 13. Rollback and incident basics

If a deployment introduces a serious issue:

1.  Use the hosting provider's previous successful deployment/rollback
    feature where available.
2.  Check backend logs and frontend browser errors.
3.  Do not repeatedly run seed scripts or manually edit production data
    while diagnosing.
4.  If payments may have been affected, reconcile Razorpay payment
    records with Forno orders before making changes.
5.  Preserve relevant logs and record what changed.

A code rollback does not automatically reverse database changes or
payments. Treat those as separate recovery tasks.

------------------------------------------------------------------------

For local installation and commands, see [setup.md](setup.md). For staff
and customer workflows, see [user-guide.md](user-guide.md).
