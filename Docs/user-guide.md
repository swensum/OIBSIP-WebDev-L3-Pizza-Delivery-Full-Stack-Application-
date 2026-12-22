# Forno User Guide

**Version 1.0 · Last updated 22 December 2026**

This guide explains how to use Forno as a customer and as a shop
administrator. It is written for a demonstration and for staff learning
the main workflows.

## 1. Getting started

Open the Forno website in a modern browser. The landing page introduces
the service and provides access to customer registration and sign-in.

Forno has two roles:

-   **Customer:** creates an account, browses pizzas, places orders and
    tracks them.
-   **Admin:** signs in through a separate admin login and manages the
    menu, stock and orders.

Admin accounts are created by the setup/seed script. Customers cannot
create an admin account through registration.

## 2. Customer guide

### 2.1 Create an account

1.  Open the registration page.
2.  Enter your name, email address and password.
3.  Follow the password requirements shown on the form. The password
    must be at least 8 characters and include a letter and a number.
4.  Submit the form.
5.  Open the verification email sent to your address.
6.  Follow the verification link.

The verification link is valid for 24 hours. If it expires, use the
resend-verification option on the verification screen.

You cannot sign in until your email address is verified.

### 2.2 Sign in

1.  Open the customer login page.
2.  Enter your registered email and password.
3.  Submit the form.

Forno keeps the customer signed in across a page refresh when the
refresh session is still valid. The access token is short-lived and is
renewed by the application.

If you cannot remember your password, use **Forgot password**.

### 2.3 Reset a forgotten password

1.  Open the Forgot Password page.
2.  Enter the email address associated with your account.
3.  Submit the request.
4.  Open the password-reset email.
5.  Follow the link and choose a new password.

The reset link is single-use and expires after one hour. If it expires
or has already been used, request another reset link.

### 2.4 Browse the pizza menu

After signing in, open the customer dashboard.

You can:

-   Browse available house pizzas.
-   Search by pizza name or description.
-   Filter by categories such as Veg, Spicy and Bestseller.
-   Review descriptions, tags and prices.
-   Choose Small, Medium or Large where available.
-   Add an available pizza to your cart.

A pizza is marked **Sold out** when one or more ingredients in its
recipe are unavailable or inactive. Sold-out pizzas cannot be added to
the cart.

### 2.5 Build a custom pizza

Open **Build Your Pizza** from the customer app.

Complete the builder steps:

1.  **Base:** choose one of the available bases.
2.  **Sauce:** choose one sauce.
3.  **Cheese:** choose one cheese.
4.  **Vegetables:** select any vegetables you want. This step is
    optional and supports multiple selections.

The animated pizza preview changes as you make selections, and the
displayed price updates.

Ingredients that are out of stock are visible but cannot be selected.
When your choices are complete, add the custom pizza to your cart.

### 2.6 Review the cart

Open the cart using the cart control.

From the cart, you can:

-   Review the pizzas and selected options.
-   Increase or decrease quantities.
-   Remove an item.
-   Continue to checkout.

**Important:** The current cart is stored in memory. Refreshing the page
clears it, so complete checkout before refreshing or closing the page.

### 2.7 Checkout and payment

1.  Continue from the cart to checkout.
2.  Choose **Delivery** or **Pickup**.
3.  Enter the required contact details.
4.  For delivery, provide a valid delivery address.
5.  Enter a 10-digit phone number.
6.  Review the item subtotal, tax, delivery fee (if applicable) and
    final total.
7.  Continue to Razorpay checkout and complete the payment flow.

The server calculates the authoritative prices using database values.
The price shown in the browser is for review; the browser cannot choose
the final order total.

The default business settings documented for Version 1.0 are 5% tax and
a ₹40 delivery fee for delivery orders. Pickup has no delivery fee.
These values may be changed in the database by an authorised operator.

**Payment environment:** The documented project is configured for
Razorpay test mode. A test payment does not transfer real money. During
a demonstration, use Razorpay's test payment options and never enter
real payment credentials.

After successful payment verification, the order is confirmed, stock is
deducted and the customer is taken to My Orders.

### 2.8 Track an order

Open **My Orders**.

The order tracker displays the current progress:

1.  **Order Received**
2.  **In Kitchen**
3.  **Sent to Delivery**
4.  **Delivered**

The admin advances the order through the workflow. The customer screen
receives status updates through Socket.io; a 30-second polling fallback
also refreshes the order data.

You may see a short notification when an order status changes.

Unpaid pending orders are not displayed in the customer's confirmed
order list.

### 2.9 Manage your profile

Open **Profile** to:

-   View your account details.
-   Change your name.
-   Change your password.
-   Sign out.

Use a strong password and do not share your login details.

## 3. Admin guide

### 3.1 Sign in as an admin

1.  Open `/admin/login` on the Forno website.
2.  Enter the admin email and password created by the admin seed script.
3.  Submit the form.

There is no public admin registration page. If the account has not been
created, a developer must configure the backend environment and run the
admin seed script against the correct database.

Do not use the sample credentials from `.env.example` on a public or
production deployment.

### 3.2 Understand the admin dashboard

The admin area provides three main workspaces:

-   **Inventory:** ingredients, quantities, low-stock thresholds and
    manual stock adjustments.
-   **Menu:** house pizzas, their descriptions, tags, prices, recipes
    and images.
-   **Orders:** paid orders, customer details, order contents and status
    progression.

### 3.3 Manage inventory

Open **Inventory**.

You can:

-   View ingredients grouped by type: bases, sauces, cheeses and
    vegetables.
-   Filter by ingredient type.
-   Show only low-stock ingredients.
-   Add a new ingredient.
-   Edit ingredient details.
-   Update the stock quantity.
-   Change the minimum stock threshold.
-   Hide or show an ingredient.

The stock controls support adding or removing quantities and setting an
exact stock amount. Do not remove more stock than is available.

**How low-stock alerts work:** Each ingredient has a threshold. When its
stock drops below that threshold, the scheduled job can include it in a
low-stock email digest. The default job schedule is every 30 minutes. An
item is not repeatedly emailed on every run; the alert logic applies a
repeat interval.

The low-stock job runs inside the backend process. It requires the
backend to remain running.

### 3.4 Manage the menu

Open **Menu**.

For a house pizza, the admin can:

-   Add a pizza.
-   Edit its name and description.
-   Edit tags.
-   Set Small, Medium and Large prices.
-   Select its base, sauce, cheese and vegetable recipe.
-   Upload or change its image.
-   Hide or show it.

Use the image upload control to select an appropriate JPG, PNG or WebP
image. The image is uploaded to Cloudinary and the returned image URL is
saved with the pizza.

Hiding a pizza or ingredient is preferred to deleting it because
historical orders need to retain the details of what was sold.

### 3.5 Manage orders

Open **Orders**.

The order list shows paid orders and excludes unpaid pending-payment
records. Each order includes customer details, items, totals and its
current status.

When an order is ready to progress, use the action button on its order
card to move it to the next valid status.

The documented status progression is:

`received → kitchen → delivery → delivered`

The system prevents skipping a step. The customer receives the updated
status through the live connection.

**Important limitation:** Admin cancellation with automatic refund and
stock restoration is not implemented in Version 1.0. Do not promise that
the admin interface can automatically cancel and refund an order.

### 3.6 Settings not managed in the admin interface

The following values are stored in the database rather than exposed
through an admin settings screen:

-   Tax percentage.
-   Delivery fee.
-   Low-stock alert email.

A developer or authorised database operator must change these values in
the `settings` collection. Take care when editing production settings.

## 4. Ready-made demonstration script

This script can be used to demonstrate the main project requirements to
a client or reviewer. Use a development or staging deployment with test
data and Razorpay test mode.

### Preparation

Before the demonstration:

-   Confirm the backend and frontend are running.
-   Confirm MongoDB, SMTP and Cloudinary are configured.
-   Run the menu/ingredient seed script if the demonstration database is
    empty.
-   Create the admin account using the seed script.
-   Keep access to the customer email inbox and Mailtrap/test email
    inbox.
-   Confirm Razorpay test keys are configured.
-   Make sure the database contains sufficient ingredient stock.

### Demonstration flow

  -----------------------------------------------------------------------
  Step                    Action                  What to show
  ----------------------- ----------------------- -----------------------
  1                       Open the landing page   Responsive design and
                                                  customer entry point

  2                       Register a new customer Registration validation

  3                       Open the verification   Email verification flow
                          email                   

  4                       Sign in as the customer Authentication and
                                                  customer dashboard

  5                       Search/filter the menu  Menu browsing and
                                                  filters

  6                       Open the custom builder Base, sauce, cheese and
                                                  multiple vegetable
                                                  choices; animated
                                                  preview

  7                       Add a pizza to the cart Cart quantity and item
                                                  management

  8                       Continue to checkout    Delivery/pickup,
                                                  contact validation and
                                                  price breakdown

  9                       Complete a Razorpay     Test-mode payment
                          test payment            confirmation

  10                      Open My Orders          Confirmed order and
                                                  current tracking status

  11                      Open a separate admin   Admin login is separate
                          session/browser         from customer
                                                  registration

  12                      Open Inventory          Ingredient stock and
                                                  threshold management

  13                      Open Menu               Add/edit/hide a house
                                                  pizza and upload an
                                                  image

  14                      Open Orders             View the new paid order
                                                  and customer details

  15                      Advance the order       Show the status update
                          status                  on the customer screen

  16                      Run or wait for the     Demonstrate the alert
                          low-stock job           flow using a test
                                                  threshold and inbox
  -----------------------------------------------------------------------

For the clearest live-tracking demonstration, keep the customer order
screen open in one browser and the admin order screen open in another.
Advance the order from the admin screen and show the customer screen
updating.

## 5. Important limitations to explain during a demo

Be transparent about the following Version 1.0 limitations:

-   The cart is cleared by a page refresh.
-   Razorpay webhook recovery is not implemented; a payment made just
    before the customer closes the browser may not be automatically
    confirmed by the application.
-   Unpaid pending orders are not automatically cleaned up.
-   Automatic admin cancellation, refund and stock restoration are not
    implemented.
-   Tax, delivery fee and alert email are not editable in the admin UI.
-   The customer notification bell is a placeholder.
-   There is no automated test suite; the project was checked manually.

Do not demonstrate real-money payments or describe test-mode payments as
live transactions.

## 6. Quick reference

  Task                    Where
  ----------------------- --------------------
  Customer registration   `/register`
  Customer login          `/login`
  Forgot password         `/forgot-password`
  Customer dashboard      `/app`
  Custom pizza builder    `/app/build`
  Checkout                `/app/checkout`
  My Orders               `/app/orders`
  Customer profile        `/app/profile`
  Admin login             `/admin/login`
  Admin inventory         `/admin/inventory`
  Admin menu              `/admin/menu`
  Admin orders            `/admin/orders`

For local installation, see [setup.md](setup.md). For deployment and
launch readiness, see [deployment.md](deployment.md).
