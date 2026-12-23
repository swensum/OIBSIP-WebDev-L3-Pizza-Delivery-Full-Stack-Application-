# User Guide

**Version 1.0 · Last updated 22 December 2026**

How to use Forno as a **customer** and as an **admin**, followed by a ready-made **demo script** for showing the whole product in about ten minutes.

---

# Part 1: Customer guide

## 1. Create an account

1. Open the website and choose **Sign in → Create an account** (or "Create a free account" on the home page).
2. Enter your name, email and a password. The password needs at least 8 characters, a letter and a number. A checklist turns green as you type.
3. You land on **Check your inbox**. Open the email and click **Verify my email**.
4. Did not get the email? Press **Resend email** (available after a short countdown).
5. Sign in. You cannot sign in until your email is verified.

**Forgot your password?** On the sign-in page choose **Forgot password?**, enter your email and use the link you receive. A reset link works **once** and for **one hour**. If you open it again, the page tells you it has expired and offers a new link.

## 2. Find a pizza

The **Dashboard** shows the house menu.

- Filter with **All, Veg, Spicy** or **Bestsellers**. The highlight follows your cursor.
- Use the **search box** at the top to search by name or description.
- Choose a size (**S, M, L**) on a card; the price changes with the size.
- A pizza marked **Sold out** cannot be added until the kitchen restocks.

Press the cart button on a card to add the pizza. A message confirms it and the number on the cart icon goes up.

## 3. Build your own pizza

Open **Build your own** from the sidebar.

1. **Base:** pick one of five.
2. **Sauce:** pick one of five.
3. **Cheese:** pick one.
4. **Vegetables:** pick as many as you like, or none.

On the side, an animated pizza is built as you choose, with a running total. You can go back to an earlier step using the step numbers at the top. Items that are out of stock are greyed out. On the last step press **Add to cart**.

## 4. Check out

1. Press the **cart icon** to open your cart. Change quantities or remove items. Press **Go to checkout**.
2. On **Order summary** choose **Delivery** or **Pickup**.
3. Enter your name and a 10-digit phone number. For delivery, enter the full address. You can leave a note for the kitchen (for example "less spicy").
4. Check the price details: subtotal, tax, delivery fee (delivery only) and total.
5. Press **Pay securely**. The payment window opens.

**Paying in test mode:** no real money is used. Choose UPI and enter `success@razorpay`, or choose Netbanking and press **Success**. (`failure@razorpay` or the **Failure** button shows what a failed payment looks like.)

If you close the payment window, nothing is charged and your cart is kept.

## 5. Track your order

After paying you arrive on **My orders**. Your order shows a progress tracker:

**Order Received → In Kitchen → Sent to Delivery** (and then *Delivered*, when it moves to **Past orders**)

You do not need to refresh. When the kitchen moves your order forward, the tracker updates and a short message appears. For **Pickup** orders the last step reads "Ready for pickup".

## 6. Your profile

Open **Profile** from the sidebar (or press your initial in the top bar).

- See your name, whether your email is verified, when you joined, your number of orders and total spent.
- **Edit name:** open *Personal information*, change it and save.
- **Change password:** open *Password & security*. Enter your current password and the new one twice. Other devices are signed out.
- **Sign out** at the bottom of the page.

## 7. Other

- The **sun / moon** button switches between light and dark mode; your choice is remembered.
- On a phone, the sidebar becomes a tab bar at the bottom of the screen.

---

# Part 2: Admin guide

## 1. Sign in

Go to **`/admin/login`** (for example `https://your-site/admin/login`). This page is not linked from the customer pages, so share the address only with staff. Use the admin email and password. Customers cannot sign in here, and admins cannot sign in through the customer page.

The admin area has three sections in the sidebar: **Inventory**, **Menu** and **Orders**.

## 2. Orders

This is the day-to-day screen.

- **Summary cards:** New orders, In kitchen, On delivery and today's sales.
- **Tabs:** Active, New, Kitchen, Delivery, Delivered, All. Counts show in brackets. The oldest order is shown first in the working tabs, like a kitchen queue.
- **Each order card shows:** the order number and time, the customer's name, a tap-to-call phone number, the address (for delivery), the kitchen note in a highlighted box, the items, the total and that it was paid online.
- **One button moves it forward:**

| Current status | Button | Next status |
|---|---|---|
| New (Order Received) | **Start cooking** | In Kitchen |
| In Kitchen | **Send to delivery** (pickup: **Ready for pickup**) | Sent to Delivery |
| Sent to Delivery | **Mark delivered** (pickup: **Mark picked up**) | Delivered |

The customer's screen updates **instantly**. Steps cannot be skipped.

- **New order alerts:** when a customer pays, a "New order" message appears, the card pops in at the top, and a red badge on **Orders** in the sidebar counts orders waiting to be started.

## 3. Inventory

Shows every base, sauce, cheese and vegetable.

- **Summary cards:** total items, low stock, out of stock, hidden.
- **Filters:** by type, and **Low stock only**. Items needing attention appear first.
- **Each card shows:** the amount in stock, a bar with a mark at the minimum level, and a status (**In stock, Low stock, Out of stock**).
- **Quick buttons:** **−10**, **+10**, **+50**. These are safe to use while orders are arriving.
- **Edit (pencil icon):**
  - *Stock (exact number):* set the exact count, for example after a stock take.
  - *Minimum stock:* the level below which you receive a low-stock email.
  - *Price*, *name* and *emoji*.
  - *Show on the customer menu:* switch off to hide the item without deleting it. Pizzas that need it show as sold out.
- **Add ingredient:** choose its type, name, price, starting stock and minimum. It appears for customers in the builder straight away.

**Automatic stock:** every paid order reduces the stock of each ingredient used (one unit of each ingredient per pizza).

**Low-stock email:** about every 30 minutes the system checks the stock. If something is below its minimum, you receive **one email** listing all low items. Each item is reported once, then again only after it was restocked and dropped again (or after 24 hours).

## 4. Menu

Manage the house pizzas customers see on their dashboard.

- **Each card shows:** photo, status (**Available, Sold out, Hidden**), tags, description, recipe, S/M/L prices and an **On the menu** switch.
- **Hide / show:** use the switch on the card. Hidden pizzas disappear from the customer menu but keep their history.
- **Edit (pencil icon):** change the name, description, tags (Veg, Spicy, Bestseller), prices, recipe (base, sauce, cheese, vegetables) and photo. A live pizza shows the recipe as you pick it.
- **Add pizza:** fill in the same form. The new pizza uses the stock of its recipe when ordered.
- **Photo:** choose a JPG, PNG or WebP image up to 5 MB. It uploads when you save. A preview is shown in the form.

## 5. Things done outside the screens

| Task | How |
|---|---|
| Change tax percent, delivery fee or the alert email address | Edit the `settings` document in the database (Atlas → Browse Collections) |
| Add another admin | A developer sets a new `ADMIN_EMAIL` and `ADMIN_PASSWORD` and runs `npm run seed:admin` |
| Reset the admin password | A developer changes `ADMIN_PASSWORD` and runs `npm run seed:admin` |

---

# Part 3: Demo script (about 10 minutes)

Use two browser windows: one normal window for the **customer** and one private window for the **admin**. Have Mailtrap open in a third tab.

| # | Where | Do this | What to point out |
|---|---|---|---|
| 1 | Customer | Open the home page and scroll | The landing page, live menu and "how it works" |
| 2 | Customer | Create an account | Live password checklist |
| 3 | Mailtrap | Open the verification email, click the link | "Email verified" page (checklist: registration with email verification) |
| 4 | Customer | Sign in | JWT login; stays signed in on refresh |
| 5 | Customer | Dashboard: use the Veg filter and search | Sizes, prices, sold-out handling |
| 6 | Customer | Build your own pizza, all four steps | Animated pizza, live price, out-of-stock items disabled |
| 7 | Customer | Add to cart, open the cart, go to checkout | Order summary with the price breakdown **before** payment |
| 8 | Admin | Open Inventory in the private window; note the stock of the chosen base | Stock cards, thresholds |
| 9 | Customer | Fill in details, press Pay, use `success@razorpay` | Razorpay checkout in test mode; "Success" confirms the order |
| 10 | Customer | Land on My orders | Status "Order Received" |
| 11 | Admin | A "New order" alert appears; open Orders | Live arrival, customer details, kitchen note |
| 12 | Admin | Inventory: compare stock with step 8 | Stock was reduced automatically |
| 13 | Admin | Press **Start cooking**; keep both windows visible | The customer's tracker moves to **In Kitchen** instantly |
| 14 | Admin | Press **Send to delivery**, then **Mark delivered** | Real-time status; the order moves to Past orders |
| 15 | Admin | Inventory: edit an ingredient, set stock below its minimum | Manual stock update, **Low** badge |
| 16 | Terminal | Run `npm run job:stock` (or wait for the schedule) | The low-stock email arrives in Mailtrap (scheduled job) |
| 17 | Admin | Menu: edit a price or hide a pizza, then refresh the customer dashboard | Menu changes without a developer |
| 18 | Customer | Profile: change the name | Account management |

## Frequently asked questions

**Why can't I add a pizza to the cart?** It is sold out: one of its ingredients ran out or was hidden. Restock it in Inventory.

**A customer says they paid but see no order.** Check the admin **Orders** page and the Razorpay dashboard. If the payment is captured but the order is missing, the customer probably closed the browser before confirmation. See the first item in the roadmap in [deployment.md](deployment.md) (webhook), and refund or enter the order manually for now.

**Can an order be cancelled?** There is no cancel button yet. Cancellation with automatic refund and restock is on the roadmap.

**Where do I see the money?** In the Razorpay dashboard. The Orders page shows today's sales as a quick figure.