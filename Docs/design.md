# Design Document

**Version 1.0 · Last updated 22 December 2026**

This document describes how Forno looks and behaves: the visual identity, the building blocks, the screens and the interaction patterns.

---

## 1. Design principles

1. **Food first.** Warm colours, big friendly shapes and room for real pizza photography.
2. **Few decisions per screen.** The builder shows one step at a time; the admin sees what needs attention first (low stock, new orders).
3. **Always show state.** Every screen has a loading, empty and error state. Every action gives immediate feedback (toast, spinner, animation).
4. **Delight with purpose.** Motion explains what happened (the pizza being built, the status moving) and is never required to use the app.
5. **Accessible by default.** Keyboard, screen readers and reduced-motion preferences are respected.

## 2. Brand

- **Name:** Forno (Italian for "oven").
- **Logo:** a flame icon next to the name in the display typeface.
- **Tone:** friendly and short. Example: "Your pizza, your rules."

## 3. Colour

Colours are defined once as design tokens (in `client/src/index.css`) and used everywhere by name. Switching theme swaps the tokens, so no screen needs special handling.

| Token | Dark theme | Light theme | Used for |
|---|---|---|---|
| `bg` | `#14110f` | `#fff8ee` | Page background |
| `surface` | `#1e1a17` | `#ffffff` | Cards, sidebars, dialogs |
| `surface-2` | `#28221e` | `#fdf0dc` | Inputs, soft panels |
| `line` (border) | `#3a322c` | `#ecdcc2` | Borders and dividers |
| `ink` (text) | `#fff6e9` | `#2a211a` | Main text |
| `muted` | `#b9ab9a` | `#7a6a58` | Secondary text |
| `tomato` | `#e63b2e` | same | Primary actions, errors, "new" |
| `basil` | `#2f9e5b` | same | Success, "in stock", verified |
| `gold` | `#f5b841` | same | Highlights, focus, warnings, "low stock" |

**Meaning of colour:** red = act or problem, green = good, gold = attention or highlight.

## 4. Typography

| Use | Font |
|---|---|
| Headings and numbers | **Fraunces** (serif, warm and characterful) |
| Body and interface | **Inter** (clean, highly legible) |

## 5. Shape, spacing and elevation

- Cards and dialogs: large rounded corners (`rounded-2xl`).
- Buttons, tabs, badges and inputs in the shopper flow: fully rounded "pill" shape.
- Borders instead of heavy shadows; a coloured soft shadow only on primary buttons.
- Content width is limited (`max-w-6xl`) so lines stay readable on wide screens.

## 6. Component library

| Component | Purpose |
|---|---|
| **Pizza card** | Photo, veg / spicy / bestseller badges, name, two-line description, size picker, price, add-to-cart button |
| **Category tabs** | One pill container; a highlight slides to the tab under the cursor and settles on the selected one |
| **Size picker** | Small segmented control (S, M, L) with the same sliding highlight |
| **Option card** | A selectable ingredient tile in the builder (radio or checkbox behaviour, "Out of stock" state) |
| **Animated pizza preview** | SVG pizza: dough spins in, sauce spreads, cheese melts, vegetables drop on |
| **Cart drawer** | Slide-in panel with items, quantities and price breakdown |
| **Order tracker** | Three-step progress with a pulsing current step |
| **Order card** | Order number, mode, time, status badge, tracker, items, total |
| **Auth field / button** | Input with icon, inline error, show/hide password, loading button |
| **Password rules** | Live checklist while typing a password |
| **Stat card** | Number with label, used on the admin pages and profile |
| **Ingredient card (admin)** | Stock number, level bar with a minimum marker, status badge, quick +/− buttons |
| **Modal form (admin)** | Add / edit ingredient and add / edit pizza (with live pizza preview and image preview) |
| **Toast** | Short confirmations and alerts, top right |
| **Skeleton** | Grey pulsing placeholders while data loads |

## 7. Motion

| Where | Motion |
|---|---|
| Landing page | A pizza builds itself in a loop in the hero (dough, sauce, cheese, toppings); floating ingredient chips; a scrolling ticker; sections fade in while scrolling; the tracker demo steps through the order statuses |
| Tabs and size pickers | Highlight slides between options (spring) |
| Builder | Steps slide; the pizza is built piece by piece |
| Order tracker | The progress line fills; the current step pulses |
| Cards and lists | Gentle fade and rise on appearance |
| Dialogs and drawers | Fade and slide |

All motion is switched off or shortened for users who enabled "reduce motion" in their system.

## 8. Navigation and layouts

| Layout | Used for | Structure |
|---|---|---|
| **Public** | Landing page | Top navbar (Menu, Build your own, My orders, theme toggle, Sign in / Open app) and a footer |
| **Auth** | Login, register, reset, verification | Split screen: animated pizza and tagline on the left (desktop only), form on the right |
| **Customer app** | `/app/...` | Left sidebar (Dashboard, Build your own, My orders, Profile) and a top bar (search, cart, theme, profile avatar). On phones the sidebar becomes a bottom tab bar |
| **Admin app** | `/admin/...` | Left sidebar (Inventory, Menu, Orders with a badge for new orders), top bar with name, theme toggle and sign out. Bottom tab bar on phones |

## 9. Screen inventory

### Public and account

| Route | Screen | Purpose |
|---|---|---|
| `/` | Landing | Hero with a self-building pizza, ticker, "endless choice" numbers and house favourites taken from the live menu, the four builder steps with the real ingredients, "How it works", a live-tracking demo, feature highlights, FAQ and a final call to action |
| `/login` | Sign in | Customer login |
| `/register` | Create account | Registration with live password rules |
| `/verify-email` | Check your inbox | Shown after registering, with a resend timer |
| `/verify-email/:token` | Verification result | Opened from the email link: verifying, success or problem |
| `/forgot-password` | Forgot password | Ask for a reset link |
| `/reset-password/:token` | Set a new password | Checks the link first; shows "Link expired" when used or old |
| `/admin/login` | Admin sign in | Separate, gold "Admin access" badge; not linked from customer pages |

### Customer app

| Route | Screen | Purpose |
|---|---|---|
| `/app` | Dashboard | Welcome banner, filters, pizza grid |
| `/app/build` | Pizza builder | Four steps with live pizza and price summary |
| `/app/checkout` | Order summary | Items, delivery or pickup, contact details, price details, pay |
| `/app/orders` | My orders | Active and past orders with the live tracker |
| `/app/profile` | Profile | Account summary, order statistics, change name, change password, sign out |

### Admin app

| Route | Screen | Purpose |
|---|---|---|
| `/admin/inventory` | Inventory | Summary cards, type filters, "low stock only", stock cards, add / edit ingredient |
| `/admin/menu` | Menu | House pizzas with status, edit, hide / show, add pizza |
| `/admin/orders` | Orders | Summary cards, status tabs, live order cards with the next-step button |

## 10. Key interaction patterns

- **Sliding highlight tabs.** One shared highlight moves under the cursor, then returns to the selected item. Used for categories, sizes and admin filters.
- **Builder.** A stepper at the top (completed steps turn green and can be revisited), options in the middle, the animated pizza and running total at the side. "Next" stays disabled until a choice is made. The vegetable step is optional.
- **Cart.** Adding a pizza shows a toast and updates the badge on the cart icon. The drawer opens from the cart icon or after adding a custom pizza.
- **Payment.** The Razorpay window opens over the page. Closing it keeps the cart; a failed payment shows a message and can be retried.
- **Admin order card.** One large button per order shows the next step. Pickup orders use pickup wording.
- **Stock card.** The bar's centre mark is the minimum level, so a quick look shows what is healthy, low or empty.

## 11. States and feedback

| State | Treatment |
|---|---|
| Loading | Skeleton cards or a spinner, announced to screen readers |
| Empty | Icon, short explanation and a next action |
| Error | Plain message and a "Try again" button |
| Form errors | Red text under the field, field outline turns red |
| Success | Toast, often with a redirect |

## 12. Accessibility

- All controls have text or an `aria-label`; icon-only buttons are labelled.
- Strong gold focus outline for keyboard users.
- Dialogs close with `Esc`; they are marked as dialogs for screen readers.
- Radio, checkbox, switch and tab roles are used where the control behaves that way.
- Status changes and progress use live regions where useful.
- Reduced-motion preference is respected.
- Colour is never the only signal: badges also carry text ("Low stock", "Sold out").

## 13. Imagery

- Pizza photos are uploaded by the admin (stored on Cloudinary). Without a photo, a warm gradient with a pizza emoji is shown.
- Badges on photos use fixed high-contrast colours so they stay readable on any image.
- Icons come from the Lucide set.