# Product Requirements Document (PRD)

**Product:** Forno, pizza ordering and inventory platform
**Version:** 1.0 · **Last updated:** 22 December 2026
**Status:** Implemented, ready for client review

---

## 1. Overview

Forno lets customers order pizza online, either from the house menu or by building their own, and lets the shop owner run the business from one admin area: see incoming orders, move them through the kitchen, and keep the ingredient stock under control.

## 2. Problem and goals

| Problem | Goal |
|---|---|
| Phone and walk-in orders are slow and error-prone | Let customers order and pay online in a few clicks |
| Customers do not know where their order is | Show live status: Order Received → In Kitchen → Sent to Delivery |
| Staff do not know when ingredients run out | Deduct stock automatically with every order and email the owner when an item runs low |
| Prices and menus change often | Let the owner edit prices, hide or add pizzas and ingredients without a developer |

**Success looks like:** a customer can register, order, pay and track a pizza without help; the owner can run a day of orders and stock from the admin area alone.

## 3. Users and roles

| Role | Who | Can do |
|---|---|---|
| **Customer** | Anyone who registers and verifies their email | Browse, build, order, pay, track, manage own profile |
| **Admin** | Shop owner or staff. Created only by the developer through a setup script, never through registration | Everything in the admin area: inventory, orders, menu |

## 4. Scope

**In scope (version 1.0):** everything in sections 5 and 6.
**Out of scope for 1.0** (see the roadmap in [deployment.md](deployment.md)): refunds started by the admin, discount coupons, delivery driver tracking on a map, customer notifications by SMS, multiple shop branches, automated test suite.

## 5. Functional requirements

All items below are implemented.

### 5.1 Accounts

| ID | Requirement |
|---|---|
| FR-01 | A visitor can register with name, email and password (at least 8 characters, a letter and a number). |
| FR-02 | A verification link is emailed. The account cannot sign in until it is verified. The link works for 24 hours. |
| FR-03 | The verification email can be sent again. |
| FR-04 | A verified user can sign in with email and password (JWT based). |
| FR-05 | The user stays signed in when the page is refreshed. |
| FR-06 | "Forgot password" emails a reset link. The link works once and for one hour. |
| FR-07 | A signed-in customer can change their name and password. |
| FR-08 | A user can sign out. |

### 5.2 Menu and dashboard

| ID | Requirement |
|---|---|
| FR-10 | The dashboard shows the available pizzas with image, description, tags and prices. |
| FR-11 | Pizzas can be filtered by Veg, Spicy and Bestseller, and searched by name or description. |
| FR-12 | Each pizza has Small, Medium and Large sizes with their own price. |
| FR-13 | A pizza whose ingredients ran out is shown as "Sold out" and cannot be added. |
| FR-14 | A pizza can be added to the cart. |

### 5.3 Custom pizza builder

| ID | Requirement |
|---|---|
| FR-20 | Step 1: choose a base (5 options). |
| FR-21 | Step 2: choose a sauce (5 options). |
| FR-22 | Step 3: choose a cheese (4 options). |
| FR-23 | Step 4: choose vegetables (8 options, multiple allowed, optional). |
| FR-24 | A live, animated pizza shows the choices as they are made, with a running price. |
| FR-25 | Out-of-stock ingredients are shown but cannot be selected. |

### 5.4 Cart, summary and payment

| ID | Requirement |
|---|---|
| FR-30 | A cart drawer lets the customer change quantities or remove items. |
| FR-31 | An order summary page shows the items, the delivery or pickup choice, contact details and the full price breakdown **before** payment. |
| FR-32 | The customer chooses Delivery or Pickup. Delivery needs an address. |
| FR-33 | Phone (10 digits) and address are validated. |
| FR-34 | Payment uses Razorpay checkout in test mode. Clicking "Success" confirms the order. |
| FR-35 | After a successful payment the order is confirmed, the cart is emptied and the customer lands on "My orders". |

### 5.5 Order tracking

| ID | Requirement |
|---|---|
| FR-40 | Order statuses shown to the customer: Order Received → In Kitchen → Sent to Delivery (then Delivered). |
| FR-41 | Status changes appear on the customer's screen in real time, without refreshing. |
| FR-42 | "My orders" lists active orders and past orders. |
| FR-43 | A short notification appears when the status of an order changes. |

### 5.6 Admin area

| ID | Requirement |
|---|---|
| FR-50 | A separate admin login that is not reachable from the customer registration flow. |
| FR-51 | An inventory dashboard shows the stock of bases, sauces, cheeses and vegetables. |
| FR-52 | Stock goes down automatically for every paid order. |
| FR-53 | Stock can be updated manually: add or remove units, or set an exact number. |
| FR-54 | Each ingredient has its own minimum stock level (threshold). |
| FR-55 | A scheduled job emails the admin when an ingredient falls below its threshold. |
| FR-56 | An order management panel lists incoming orders with customer details, items and totals. |
| FR-57 | The admin updates an order's status with one button; the customer sees it instantly. |
| FR-58 | New paid orders appear live for the admin, with a notification. |
| FR-59 | The admin can edit house pizzas (name, description, tags, prices, recipe, image), hide or show them, and add new ones. |
| FR-60 | The admin can add ingredients and hide or show them. |

### 5.7 Platform

| ID | Requirement |
|---|---|
| FR-70 | Light and dark themes, remembered between visits. |
| FR-71 | Fully responsive: phone, tablet and desktop layouts. |

## 6. Traceability: the client's checklist

| Client requirement | Implemented | Where to see it |
|---|---|---|
| User registration with email verification | Yes | `/register`, then the email link |
| User login with JWT authorisation | Yes | `/login` |
| Forgot password flow (email reset link) | Yes | `/forgot-password` |
| Dashboard displaying available pizza varieties | Yes | `/app` |
| Pizza builder, step 1: base (5 options) | Yes | `/app/build` |
| Pizza builder, step 2: sauce (5 options) | Yes | `/app/build` |
| Pizza builder, step 3: cheese type | Yes | `/app/build` |
| Pizza builder, step 4: vegetables (multiple select) | Yes | `/app/build` |
| Order summary page before payment | Yes | `/app/checkout` |
| Razorpay checkout (test mode, "Success" confirms) | Yes | Pay button on checkout |
| Real-time order status on the user dashboard | Yes | `/app/orders` (live, via Socket.io) |
| Separate admin login | Yes | `/admin/login` |
| Inventory dashboard (bases, sauces, cheeses, vegetables) | Yes | `/admin/inventory` |
| Stock automatically decremented after each order | Yes | Happens when payment is verified |
| Manual stock update for each item | Yes | Inventory: +10 / +50, Edit form |
| Automated email when stock is below a configurable threshold, by scheduled job | Yes | node-cron job, email in the admin inbox |
| Order management panel with status updates | Yes | `/admin/orders` |
| Status changes reflected live on the user's dashboard | Yes | Socket.io, with 30-second polling as a safety net |

**Extras delivered beyond the checklist:** animated pizza preview, menu management with image upload, customer profile page, light/dark theme, live new-order alerts for the admin.

## 7. Business rules

**Pricing**
1. All prices are calculated by the **server** from the database. The browser only sends which pizzas, sizes and quantities; it can never set a price.
2. A house pizza costs the price of its size (S, M or L).
3. A custom pizza costs the sum of the prices of the chosen base, sauce, cheese and vegetables. It has no size.
4. Tax is a percentage of the subtotal (default **5%**, rounded to the nearest rupee).
5. A delivery fee (default **₹40**) is added for delivery orders only. Pickup has none.
6. Total = subtotal + tax + delivery fee − discount (discounts are not used yet).

**Stock**
7. One pizza uses **one unit of each ingredient** in its recipe, whatever its size.
8. Stock is checked when the order is created and deducted only **after the payment is verified**.
9. If something sells out while the customer is paying, the order is cancelled and the payment is refunded.
10. A house pizza is "Sold out" when any ingredient in its recipe is out of stock or hidden.

**Orders**
11. Status flow: `pending_payment → received → kitchen → delivery → delivered`. Steps cannot be skipped. An order can also be `cancelled`.
12. Unpaid (`pending_payment`) orders are invisible to customers and admins.
13. Limits: up to 20 of one item, up to 20 lines per order, phone number of 10 digits, delivery address of at least 8 characters.

**Alerts**
14. Each ingredient has a minimum level. One email lists all items below their minimum.
15. An item is reported once. It is reported again only after it was restocked and dropped again, or after 24 hours.

**Security**
16. Admin accounts are created only by a setup script.
17. Customers cannot sign in before verifying their email.

## 8. Non-functional requirements

| Area | Requirement | How it is met |
|---|---|---|
| Security | Protect accounts, payments and data | Hashed passwords, httpOnly refresh cookie, signature-checked payments, rate limiting, input validation, role checks on every admin route |
| Reliability | Never sell stock that does not exist; never confirm a payment twice | Atomic stock updates; payment confirmation is safe to repeat |
| Performance | Fast, smooth screens | Single-page app, cached data (TanStack Query), optimised images |
| Usability | Easy for first-time users | Clear steps, validation messages, loading, empty and error states on every screen |
| Accessibility | Usable with keyboard and screen readers | Labelled controls, visible focus outline, Esc closes dialogs, reduced-motion support |
| Responsiveness | Works on phones | Sidebar becomes a bottom tab bar on small screens |
| Maintainability | Easy to extend | Modular folders, one validation and error format, documented API |

## 9. Assumptions and constraints

- One shop, one currency (INR), English interface.
- Razorpay runs in **test mode** until the client completes account verification for live payments.
- Development emails go to a Mailtrap sandbox inbox. A real email provider is needed for launch.
- Tax rate, delivery fee and the alert email live in the database (`settings`). There is no admin screen for them yet.

## 10. Risks and open items

| Risk | Impact | Mitigation |
|---|---|---|
| Customer pays then closes the browser before confirmation | Money taken, order not confirmed | Add a Razorpay webhook before accepting real payments (roadmap, high priority) |
| Free hosting tiers put the server to sleep | The low-stock job does not run | Use an always-on plan |
| No automated tests | Regressions are caught only by manual checking | Add tests in a later phase |

## 11. Future enhancements

See the prioritised roadmap in [deployment.md](deployment.md).
