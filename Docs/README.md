# Forno: Project Documentation

Forno is a full-stack pizza ordering and inventory management platform. Customers browse a menu or build their own pizza, pay online (Razorpay test mode) and watch the order move from the kitchen to their door. The shop owner manages stock, orders and the menu from a separate admin area.

**Version 1.0 · Last updated 22 December 2026**

---

## The documents

| File | Read it to learn... | Audience |
|---|---|---|
| [prd.md](prd.md) | What the product does, for whom, and the business rules behind it | Everyone |
| [user-guide.md](user-guide.md) | How to use the app as a customer and as an admin, plus a ready-made demo script | Client, shop staff |
| [design.md](design.md) | How it looks and behaves: colours, components, screens, accessibility | Client, designers |
| [architecture.md](architecture.md) | How the system is put together and why it was built that way | Developers, technical reviewers |
| [database.md](database.md) | What data is stored and how the pieces relate | Developers |
| [api.md](api.md) | Every server endpoint and live (real-time) event | Developers |
| [implementation.md](implementation.md) | How each feature was built, in which order, and where the code lives | Developers |
| [setup.md](setup.md) | How to install and run the project on a computer | Developers |
| [deployment.md](deployment.md) | How to put it online, the launch checklist, known limitations and the roadmap | Client, developers |

## Suggested reading order

- **Client / non-technical reader:** `prd.md` → `user-guide.md` → `design.md` → the "Known limitations" part of `deployment.md`.
- **Developer taking over the project:** `setup.md` → `architecture.md` → `database.md` → `api.md` → `implementation.md` → `deployment.md`.

## The product at a glance

| | |
|---|---|
| **Two roles** | Customer, and Admin (a separate login that cannot be reached through registration) |
| **Customer features** | Sign-up with email verification, login, password reset, menu with filters and search, custom pizza builder, cart, checkout, Razorpay payment, live order tracking, profile |
| **Admin features** | Inventory with automatic and manual stock updates, low-stock email alerts, live order management, menu management with image upload |
| **Real time** | Status changes made by the admin appear on the customer's screen instantly (Socket.io) |
| **Payments** | Razorpay, test mode (no real money moves) |

## Technology

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS 4, Framer Motion, TanStack Query, Zustand, React Router |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Real time | Socket.io |
| Payments | Razorpay |
| Email | Nodemailer (Mailtrap sandbox during development) |
| Scheduled jobs | node-cron |
| Images | Cloudinary |
| Validation and security | zod, JWT, bcrypt, Helmet, rate limiting |

## Project status

Every item in the original client checklist is implemented and was verified by hand (see the traceability table in [prd.md](prd.md)). A few improvements are deliberately left for a later phase. They are listed honestly, with priorities, in [deployment.md](deployment.md).

## Folder layout

```
forno/
├── client/     React website (customer area and admin area)
├── server/     Express API, database models, background job
└── docs/       This documentation
```
