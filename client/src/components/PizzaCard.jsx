import { useId, useState } from 'react'
import { Flame, Info, Leaf, ShoppingCart, Star, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useCartStore } from '../store/cartStore.js'

const SIZES = ['S', 'M', 'L']

function VegBadge() {
  return (
    <span className="flex h-6 items-center gap-1 rounded-md bg-black/65 px-2 text-[10px] font-semibold text-white shadow-md backdrop-blur-md">
      <Leaf size={12} className="text-green-400" aria-hidden />
      Veg
    </span>
  )
}

function SpicyBadge() {
  return (
    <span className="flex h-6 items-center gap-1 rounded-md bg-black/65 px-2 text-[10px] font-semibold text-white shadow-md backdrop-blur-md">
      <Flame size={12} className="text-orange-400" aria-hidden />
      Spicy
    </span>
  )
}

function BestsellerBadge() {
  return (
    <span className="flex h-6 items-center gap-1 rounded-md bg-gold px-2 text-[10px] font-bold text-[#2a211a] shadow-md">
      <Star size={11} className="fill-current" aria-hidden />
      Bestseller
    </span>
  )
}

function SizePicker({ pizzaId, value, onChange }) {
  const [hovered, setHovered] = useState(null)

  // Highlight sits on the hovered size, or on the selected size when not hovering.
  const highlighted = hovered ?? value

  return (
    <div
      role="radiogroup"
      aria-label="Pizza size"
      onMouseLeave={() => setHovered(null)}
      className="flex rounded-full border border-line bg-surface-2 p-0.5"
    >
      {SIZES.map((s) => {
        const isHighlighted = highlighted === s
        return (
          <button
            key={s}
            role="radio"
            aria-checked={value === s}
            onClick={() => onChange(s)}
            onMouseEnter={() => setHovered(s)}
            onFocus={() => setHovered(s)}
            onBlur={() => setHovered(null)}
            className={`relative h-7 w-9 rounded-full text-xs font-bold transition-colors ${
              isHighlighted ? 'text-[#2a211a]' : 'text-muted'
            }`}
          >
            {isHighlighted && (
              <motion.span
                layoutId={`size-pill-${pizzaId}`}
                className="absolute inset-0 rounded-full bg-gold"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative z-10">{s}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Detail panel (opens over the image and the text under it) ---------- */

const TAG_LABEL = { veg: 'Veg', spicy: 'Spicy', bestseller: 'Bestseller' }
const TAG_COLOR = { veg: 'text-green-400', spicy: 'text-orange-400', bestseller: 'text-gold' }

// The panel wipes up from the bottom, then its rows pop in one after another.
const panel = (reduce) => ({
  hidden: { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0 },
  show: {
    clipPath: 'inset(0% 0% 0% 0%)',
    opacity: 1,
    transition: {
      duration: reduce ? 0 : 0.3,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: reduce ? 0 : 0.05,
      delayChildren: reduce ? 0 : 0.1,
    },
  },
  exit: {
    clipPath: 'inset(100% 0% 0% 0%)',
    opacity: 0,
    transition: { duration: reduce ? 0 : 0.2 },
  },
})

const row = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
}

function Details({ id, pizza, size, pinned }) {
  const reduce = useReducedMotion()
  const r = pizza.recipe
  // Works even if the server has not been updated yet (no recipe -> that part is skipped)
  const parts = r ? [r.base, r.sauce, r.cheese, ...(r.veggies ?? [])].filter(Boolean) : []

  return (
    <motion.div
      id={id}
      variants={panel(reduce)}
      initial="hidden"
      animate="show"
      exit="exit"
      className={`absolute inset-0 z-10 flex flex-col gap-2 bg-[#14110f]/90 p-3.5 text-white backdrop-blur-sm ${
        pinned ? 'overflow-y-auto' : 'pointer-events-none overflow-hidden'
      }`}
    >
      <motion.div variants={row} className="flex items-start justify-between gap-2">
        <h4 className="font-display text-base font-bold leading-tight">{pizza.name}</h4>
        <div className="flex shrink-0 flex-wrap justify-end gap-1">
          {pizza.tags.map((t) => (
            <span key={t} className={`rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold ${TAG_COLOR[t] ?? ''}`}>
              {TAG_LABEL[t] ?? t}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.p variants={row} className="line-clamp-5 text-xs leading-4 text-white/80">
        {pizza.description}
      </motion.p>

      {parts.length > 0 && (
        <motion.div variants={row}>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-gold">Made with</p>
          <ul className="flex flex-wrap gap-1 pr-9">
            {parts.map((p, i) => (
              <li key={`${p.name}-${i}`} className="rounded-full bg-white/10 px-2 py-0.5 text-[11px]">
                <span aria-hidden>{p.emoji} </span>
                {p.name}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.div variants={row} className="mt-auto flex gap-1.5">
        {SIZES.map((s) => (
          <span
            key={s}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              s === size ? 'bg-gold text-[#2a211a]' : 'bg-white/10'
            }`}
          >
            {s} · ₹{pizza.prices[s]}
          </span>
        ))}
      </motion.div>
    </motion.div>
  )
}

/* ---------- The card ---------- */

export default function PizzaCard({ pizza }) {
  const [size, setSize] = useState('M')
  const [hovered, setHovered] = useState(false) // mouse is over the image / text area
  const [pinned, setPinned] = useState(false) // opened with the (i) button (touch and keyboard)
  const panelId = useId()
  const addItem = useCartStore((s) => s.addItem)

  const open = hovered || pinned

  // Only a mouse or pen opens it by hovering; on touch screens the (i) button does it
  const onEnter = (e) => e.pointerType !== 'touch' && setHovered(true)
  const onLeave = (e) => e.pointerType !== 'touch' && setHovered(false)

  const handleAdd = () => {
    if (pizza.soldOut) return
    addItem(pizza, size)
    toast.success(`${pizza.name} (${size}) added to cart`)
  }

  return (
    <article
      onKeyDown={(e) => e.key === 'Escape' && setPinned(false)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-transform hover:-translate-y-1"
    >
      {/* Hover zone: the image and the name / description under it */}
      <div className="relative" onPointerEnter={onEnter} onPointerLeave={onLeave}>
        <div className="relative aspect-[4/3] overflow-hidden">
          {pizza.image ? (
            <img
              src={pizza.image}
              alt={pizza.name}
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

          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/35 to-transparent" />

          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
            {pizza.tags.includes('veg') && <VegBadge />}
            {pizza.tags.includes('spicy') && <SpicyBadge />}
          </div>

          {pizza.tags.includes('bestseller') && (
            <div className="absolute right-2.5 top-2.5">
              <BestsellerBadge />
            </div>
          )}

          {pizza.soldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#2a211a]">Sold out</span>
            </div>
          )}

          {/* Info button: the way in for touch screens and keyboards */}
          <button
            type="button"
            onClick={() => setPinned((v) => !v)}
            aria-expanded={pinned}
            aria-controls={panelId}
            aria-label={pinned ? `Hide details for ${pizza.name}` : `Show details for ${pizza.name}`}
            className="absolute bottom-2.5 right-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white shadow-md backdrop-blur-md transition-colors hover:bg-black/80"
          >
            {pinned ? <X size={15} aria-hidden /> : <Info size={15} aria-hidden />}
          </button>
        </div>

        <div className="px-3.5 pt-3.5">
          <h3 className="font-display text-lg font-bold leading-tight">{pizza.name}</h3>

          {/* Max 2 lines, then "..." ; min-h keeps all cards the same height */}
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-muted">{pizza.description}</p>
        </div>

        <AnimatePresence>{open && <Details id={panelId} pizza={pizza} size={size} pinned={pinned} />}</AnimatePresence>
      </div>

      <div className="mt-auto px-3.5 pb-3.5 pt-3">
        <div className="flex items-center justify-between">
          <SizePicker pizzaId={pizza.id} value={size} onChange={setSize} />
          <p className="text-lg font-bold">₹{pizza.prices[size]}</p>
        </div>

        <button
          onClick={handleAdd}
          disabled={pizza.soldOut}
          aria-label={`Add ${pizza.name} (${size}) to cart`}
          title="Add to cart"
          className="mt-3 flex h-9 w-full items-center justify-center rounded-full bg-tomato text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
        >
          <ShoppingCart size={17} aria-hidden />
        </button>
      </div>
    </article>
  )
}