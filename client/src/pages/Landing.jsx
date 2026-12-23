import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Bike,
  ChefHat,
  ChevronDown,
  CreditCard,
  Flame,
  PackageCheck,
  Pizza,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
} from 'lucide-react'
import OrderTracker from '../components/OrderTracker.jsx'
import PizzaPreview from '../components/PizzaPreview.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { STATUS_LABEL } from '../lib/orderStatus.js'
import { useIngredients, usePizzas } from '../lib/queries.js'

/* ---------- Small shared pieces ---------- */

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5 },
}

function Section({ eyebrow, title, subtitle, children, className = '' }) {
  return (
    <section className={`px-4 py-16 md:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl">
        <motion.div {...reveal} className="mx-auto mb-12 max-w-2xl text-center">
          {eyebrow && <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">{eyebrow}</p>}
          <h2 className="font-display text-3xl font-bold md:text-4xl">{title}</h2>
          {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
        </motion.div>
        {children}
      </div>
    </section>
  )
}

/* ---------- Hero: a pizza that builds itself ---------- */

const BUILD = [
  { caption: 'Fresh dough, rolled out', base: 'classic' },
  { caption: 'Tomato sauce, spread out', base: 'classic', sauce: 'tomato-basil' },
  { caption: 'Mozzarella, melted', base: 'classic', sauce: 'tomato-basil', cheese: 'mozzarella' },
  {
    caption: 'Your favourite toppings',
    base: 'classic',
    sauce: 'tomato-basil',
    cheese: 'mozzarella',
    veggies: ['mushroom', 'olives'],
  },
  {
    caption: 'Piled high, ready for the oven',
    base: 'classic',
    sauce: 'tomato-basil',
    cheese: 'mozzarella',
    veggies: ['mushroom', 'olives', 'tomato', 'capsicum', 'onion'],
  },
]

const CHIPS = [
  { text: '🍅 Tomato basil', cls: 'left-0 top-[10%]', delay: 0 },
  { text: '🧀 Mozzarella', cls: 'right-0 top-[28%]', delay: 0.8 },
  { text: '🍄 Mushroom', cls: 'left-2 bottom-[24%]', delay: 1.6 },
  { text: '🔥 Fresh from the oven', cls: 'right-2 bottom-[6%]', delay: 2.4 },
]

function HeroPizza() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)

  useEffect(() => {
    if (reduce) return
    const last = i === BUILD.length - 1
    const t = setTimeout(() => setI((n) => (n + 1) % BUILD.length), last ? 3500 : 1900)
    return () => clearTimeout(t)
  }, [i, reduce])

  const stage = reduce ? BUILD[BUILD.length - 1] : BUILD[i]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="relative mx-auto w-full max-w-[460px]"
    >
      <div className="absolute inset-4 rounded-full bg-gradient-to-br from-gold/40 to-tomato/30 blur-3xl" aria-hidden />

      <div className="relative [&>svg]:max-w-none" role="img" aria-label="A pizza being built layer by layer">
        <PizzaPreview
          baseId={stage.base}
          sauceId={stage.sauce}
          cheeseId={stage.cheese}
          veggieIds={stage.veggies ?? []}
        />
      </div>

      {CHIPS.map((c) => (
        <motion.span
          key={c.text}
          aria-hidden
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 4, delay: c.delay, ease: 'easeInOut' }}
          className={`absolute hidden rounded-full border border-line bg-surface/90 px-3 py-1.5 text-sm font-semibold shadow-lg backdrop-blur sm:block ${c.cls}`}
        >
          {c.text}
        </motion.span>
      ))}

      <div className="relative mt-3 h-6 text-center" aria-live="off">
        <AnimatePresence mode="wait">
          <motion.p
            key={stage.caption}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="text-sm font-semibold text-muted"
          >
            {stage.caption}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function Hero({ user }) {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-12 md:pb-24 md:pt-20">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-tomato/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-20 top-40 h-80 w-80 rounded-full bg-gold/20 blur-3xl" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-1.5 text-sm font-semibold text-gold backdrop-blur">
            <Flame size={15} aria-hidden />
            Stone-baked · Made to order
          </p>
          <h1 className="font-display text-5xl font-bold leading-[1.05] md:text-7xl">
            Your pizza,
            <br />
            <span className="text-tomato">your rules.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted md:text-xl">
            Design a pizza from scratch or pick a house favourite, then track it live from the oven to your door.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/build"
              className="inline-flex items-center gap-2 rounded-full bg-tomato px-7 py-3.5 font-semibold text-white shadow-lg shadow-tomato/30 transition-transform hover:scale-105"
            >
              Build your own
              <ArrowRight size={18} aria-hidden />
            </Link>
            <Link
              to="/menu"
              className="rounded-full border border-line px-7 py-3.5 font-semibold transition-colors hover:border-gold hover:text-gold"
            >
              Browse the menu
            </Link>
          </div>

          {!user && (
            <p className="mt-4 text-sm text-muted">
              New here?{' '}
              <Link to="/register" className="font-semibold text-gold underline-offset-4 hover:underline">
                Create a free account
              </Link>
            </p>
          )}

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-basil" aria-hidden />
              Secure Razorpay checkout
            </li>
            <li className="flex items-center gap-2">
              <Radio size={16} className="text-basil" aria-hidden />
              Live order tracking
            </li>
            <li className="flex items-center gap-2">
              <Bike size={16} className="text-basil" aria-hidden />
              Delivery or pickup
            </li>
          </ul>
        </motion.div>

        <HeroPizza />
      </div>
    </section>
  )
}

/* ---------- Scrolling ticker ---------- */

const TICKER = ['Stone-baked', 'Made to order', 'Build your own', 'Live order tracking', 'Secure payments', 'Pickup or delivery', 'Fresh toppings']

function Ticker() {
  const reduce = useReducedMotion()
  const items = [...TICKER, ...TICKER]

  return (
    <div className="overflow-hidden border-y border-line bg-surface/60 py-4" aria-hidden>
      <motion.div
        className="flex w-max whitespace-nowrap"
        animate={reduce ? undefined : { x: ['0%', '-50%'] }}
        transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
      >
        {items.map((text, i) => (
          <span key={i} className="flex items-center gap-10 pr-10 font-display text-lg text-muted">
            {text}
            <Flame size={16} className="text-tomato" />
          </span>
        ))}
      </motion.div>
    </div>
  )
}

/* ---------- Numbers from the real menu ---------- */

function Stats() {
  const { data } = useIngredients()
  const count = (key) => data?.[key]?.length

  const combos = data
    ? data.bases.length * data.sauces.length * data.cheeses.length * 2 ** Math.min(data.veggies.length, 16)
    : 0

  const items = [
    { value: count('bases'), label: 'Crusts' },
    { value: count('sauces'), label: 'Sauces' },
    { value: count('cheeses'), label: 'Cheeses' },
    { value: count('veggies'), label: 'Toppings' },
  ]

  return (
    <section className="px-4 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <motion.div
          {...reveal}
          className="overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-tomato/15 via-surface to-gold/10 p-8 md:p-12"
        >
          <div className="grid items-center gap-8 md:grid-cols-[1.2fr_2fr]">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-gold">Endless choice</p>
              <h2 className="font-display text-3xl font-bold md:text-4xl">
                {combos > 0 ? (
                  <>
                    <span className="text-tomato">{combos.toLocaleString('en-IN')}+</span> ways to build your pizza
                  </>
                ) : (
                  'Build it exactly how you like it'
                )}
              </h2>
            </div>

            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {items.map((s) => (
                <div key={s.label} className="rounded-2xl border border-line bg-surface/70 p-4 text-center backdrop-blur">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{s.label}</dt>
                  <dd className="mt-1 font-display text-4xl font-bold">{s.value ?? '–'}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------- Popular pizzas (from the live menu) ---------- */

function Popular() {
  const { data, isLoading, isError } = usePizzas()

  const picks = [...(data ?? [])]
    .filter((p) => !p.soldOut)
    .sort((a, b) => Number(b.tags.includes('bestseller')) - Number(a.tags.includes('bestseller')))
    .slice(0, 3)

  if (isError || (!isLoading && picks.length === 0)) return null

  return (
    <Section
      eyebrow="House favourites"
      title="Start with a classic"
      subtitle="Hand-picked recipes from our menu. Pick one, or use it as inspiration for your own."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-line bg-surface" />
            ))
          : picks.map((p, i) => (
              <motion.div key={p.id} {...reveal} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <Link
                  to="/menu"
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-transform hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold/40 via-tomato/40 to-tomato/70 text-6xl"
                        aria-hidden
                      >
                        🍕
                      </div>
                    )}
                    {p.tags.includes('bestseller') && (
                      <span className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-gold px-2.5 py-1 text-xs font-bold text-[#2a211a] shadow-md">
                        <Sparkles size={12} aria-hidden />
                        Bestseller
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-xl font-bold">{p.name}</h3>
                    <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-muted">{p.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-bold">
                        <span className="text-sm font-normal text-muted">from </span>₹{p.prices.S}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold transition-transform group-hover:translate-x-1">
                        Order now <ArrowRight size={15} aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
      </div>

      <motion.div {...reveal} className="mt-10 text-center">
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-semibold transition-colors hover:border-gold hover:text-gold"
        >
          See the full menu
          <ArrowRight size={16} aria-hidden />
        </Link>
      </motion.div>
    </Section>
  )
}

/* ---------- Build-your-own ingredients (from the live menu) ---------- */

const GROUPS = [
  { key: 'bases', label: 'Pick a base' },
  { key: 'sauces', label: 'Choose a sauce' },
  { key: 'cheeses', label: 'Add cheese' },
  { key: 'veggies', label: 'Load the toppings' },
]

function Ingredients() {
  const { data } = useIngredients()
  if (!data || GROUPS.every((g) => data[g.key].length === 0)) return null

  return (
    <Section
      eyebrow="Make it yours"
      title="Four steps to your perfect pizza"
      subtitle="Mix and match from fresh ingredients. Watch your pizza come together as you choose."
      className="border-y border-line bg-surface/50"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {GROUPS.map((g, i) => (
          <motion.div
            key={g.key}
            {...reveal}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-start"
          >
            <div className="flex shrink-0 items-center gap-3 sm:w-52">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-tomato font-bold text-white">{i + 1}</span>
              <p className="font-display text-lg font-bold">{g.label}</p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {data[g.key].map((item) => (
                <li
                  key={item.id}
                  title={item.inStock ? undefined : 'Out of stock right now'}
                  className={`rounded-full border border-line bg-bg px-3.5 py-1.5 text-sm ${item.inStock ? '' : 'opacity-45'}`}
                >
                  <span aria-hidden>{item.emoji} </span>
                  {item.name}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <motion.div {...reveal} className="mt-10 text-center">
        <Link
          to="/build"
          className="inline-flex items-center gap-2 rounded-full bg-tomato px-7 py-3.5 font-semibold text-white shadow-lg shadow-tomato/30 transition-transform hover:scale-105"
        >
          <ChefHat size={18} aria-hidden />
          Start building
        </Link>
      </motion.div>
    </Section>
  )
}

/* ---------- How it works ---------- */

const STEPS = [
  { icon: ChefHat, title: 'Build it your way', text: 'Pick a house favourite or design your own in four easy steps.' },
  { icon: CreditCard, title: 'Pay securely', text: 'Checkout in seconds with Razorpay. Your order is confirmed instantly.' },
  { icon: Radio, title: 'Watch it live', text: 'Follow your pizza from the kitchen to delivery in real time.' },
  { icon: Pizza, title: 'Enjoy', text: 'Delivered to your door, or ready for pickup at the counter.' },
]

function HowItWorks() {
  return (
    <Section eyebrow="Simple as 1, 2, 3, 4" title="How it works">
      <div className="relative grid gap-6 md:grid-cols-4">
        <div className="absolute left-[12.5%] right-[12.5%] top-10 hidden h-0.5 bg-gradient-to-r from-tomato/60 via-gold/60 to-basil/60 md:block" aria-hidden />
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            {...reveal}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="relative rounded-2xl border border-line bg-surface p-6 text-center"
          >
            <span className="relative z-10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-tomato bg-surface text-tomato">
              <Icon size={26} aria-hidden />
            </span>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">Step {i + 1}</p>
            <h3 className="mt-1 font-display text-xl font-bold">{title}</h3>
            <p className="mt-2 text-muted">{text}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ---------- Live tracking demo ---------- */

const DEMO = ['received', 'kitchen', 'delivery']
const DEMO_BADGE = {
  received: 'bg-gold/20 text-gold',
  kitchen: 'bg-tomato/15 text-tomato',
  delivery: 'bg-basil/15 text-basil',
}

function TrackerDemo() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(reduce ? 1 : 0)

  useEffect(() => {
    if (reduce) return
    const t = setTimeout(() => setI((n) => (n + 1) % DEMO.length), 2600)
    return () => clearTimeout(t)
  }, [i, reduce])

  const status = DEMO[i]

  return (
    <Section className="border-y border-line bg-surface/50">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <motion.div {...reveal}>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">Live tracking</p>
          <h2 className="font-display text-3xl font-bold md:text-4xl">Watch it travel from oven to door</h2>
          <p className="mt-4 text-lg text-muted">
            No more wondering where your pizza is. The moment the kitchen moves your order along, your screen updates, with no refreshing.
          </p>
          <ul className="mt-6 space-y-3">
            {['Order Received', 'In Kitchen', 'Sent to Delivery'].map((s) => (
              <li key={s} className="flex items-center gap-3 font-semibold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-basil/15 text-basil">
                  <PackageCheck size={14} aria-hidden />
                </span>
                {s}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div {...reveal} className="rounded-2xl border border-line bg-surface p-6 shadow-xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted">Example order</p>
              <p className="font-display text-xl font-bold">#FRN-1042</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${DEMO_BADGE[status]}`}>
              {STATUS_LABEL[status]}
            </span>
          </div>
          <OrderTracker status={status} mode="delivery" />
          <p className="mt-5 text-center text-xs text-muted">A demo. Your real orders update the same way, instantly.</p>
        </motion.div>
      </div>
    </Section>
  )
}

/* ---------- Feature highlights ---------- */

const FEATURES = [
  { icon: ChefHat, title: 'Build it your way', text: 'A live, animated pizza shows every choice as you make it, with the price updating as you go.' },
  { icon: Radio, title: 'Live order tracking', text: 'See each step from the kitchen to your door, updated the instant it happens.' },
  { icon: ShieldCheck, title: 'Secure payments', text: 'Pay through Razorpay. Prices are always checked on our side, so what you see is what you pay.' },
  { icon: Store, title: 'Delivery or pickup', text: 'Have it brought to you, or collect it at the counter and skip the delivery fee.' },
  { icon: PackageCheck, title: 'Honest availability', text: 'If an ingredient runs out, the pizza shows as sold out instead of failing at checkout.' },
  { icon: Smartphone, title: 'Made for every screen', text: 'Order from your phone, tablet or laptop, in light or dark mode.' },
]

function Features() {
  return (
    <Section eyebrow="Why Forno" title="Everything you need for a perfect order">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            {...reveal}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
            className="group rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-gold"
          >
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-tomato/10 text-tomato transition-transform group-hover:scale-110">
              <Icon size={24} aria-hidden />
            </span>
            <h3 className="font-display text-xl font-bold">{title}</h3>
            <p className="mt-2 text-muted">{text}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ---------- FAQ ---------- */

const FAQ = [
  {
    q: 'Do I need an account to order?',
    a: 'Yes. Creating one is free and takes a minute. We email you a link to verify your address, and then you can order and track your pizzas.',
  },
  {
    q: 'How does the custom pizza builder work?',
    a: 'Choose a base, a sauce and a cheese, then add as many vegetables as you like. The price updates as you go and you can see the pizza take shape before you add it to your cart.',
  },
  {
    q: 'Can I collect my order instead of having it delivered?',
    a: 'Yes. Choose Pickup at checkout. There is no delivery fee, and you collect your order at the counter when its status shows it is ready.',
  },
  {
    q: 'How do I know where my order is?',
    a: 'Open My orders. Your order moves from Order Received to In Kitchen to Sent to Delivery, and the screen updates by itself.',
  },
  {
    q: 'What happens if an ingredient runs out?',
    a: 'Pizzas that cannot be made right now are marked as sold out, and unavailable ingredients cannot be picked in the builder. If something sells out while you are paying, the order is cancelled and your payment is refunded.',
  },
]

function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <Section eyebrow="Questions" title="Good to know" className="pt-0 md:pt-0">
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQ.map((item, i) => {
          const isOpen = open === i
          return (
            <motion.div key={item.q} {...reveal} transition={{ duration: 0.4, delay: i * 0.05 }} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <button
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold transition-colors hover:bg-surface-2"
              >
                {item.q}
                <ChevronDown size={20} className={`shrink-0 text-gold transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="border-t border-line px-5 pb-5 pt-4 text-muted">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </Section>
  )
}

/* ---------- Final call to action ---------- */

function FinalCta({ user }) {
  const home = user ? (user.role === 'admin' ? '/admin' : '/app') : '/register'

  return (
    <section className="px-4 pb-20">
      <motion.div
        {...reveal}
        className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-tomato to-tomato/70 px-6 py-14 text-center text-white md:py-20"
      >
        <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-gold/30 blur-3xl" aria-hidden />

        <div className="relative">
          <Flame className="mx-auto mb-4" size={40} aria-hidden />
          <h2 className="font-display text-4xl font-bold md:text-5xl">Hungry? The oven is warm.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">
            Build your pizza in a minute and watch it come together, from the first scoop of sauce to your front door.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={home}
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-tomato shadow-lg transition-transform hover:scale-105"
            >
              {user ? 'Go to my dashboard' : 'Create free account'}
              <ArrowRight size={18} aria-hidden />
            </Link>
            <Link
              to="/build"
              className="rounded-full border-2 border-white/70 px-7 py-3.5 font-semibold transition-colors hover:bg-white/10"
            >
              Build your own
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

/* ---------- Page ---------- */

export default function Landing() {
  const { user } = useAuth()

  return (
    <>
      <Hero user={user} />
      <Ticker />
      <Stats />
      <Popular />
      <Ingredients />
      <HowItWorks />
      <TrackerDemo />
      <Features />
      <Faq />
      <FinalCta user={user} />
    </>
  )
}