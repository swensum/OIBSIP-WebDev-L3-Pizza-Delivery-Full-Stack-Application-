import { useState } from 'react'
import { Flame, Leaf, ShoppingCart, Star } from 'lucide-react'
import { motion } from 'framer-motion'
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
            className={`relative h-7 w-9 rounded-full text-xs font-bold transition-colors ${isHighlighted ? 'text-[#2a211a]' : 'text-muted'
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

export default function PizzaCard({ pizza }) {
  const [size, setSize] = useState('M')
  const addItem = useCartStore((s) => s.addItem)

  const handleAdd = () => {
    if (pizza.soldOut) return
    addItem(pizza, size)
    toast.success(`${pizza.name} (${size}) added to cart`)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-transform hover:-translate-y-1">
      <div className="relative aspect-[16/10] overflow-hidden">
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
            <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#2a211a]">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="font-display text-lg font-bold leading-tight">{pizza.name}</h3>

        {/* Max 2 lines, then "..." ; min-h keeps all cards the same height */}
        <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-muted">
          {pizza.description}
        </p>

        <div className="mt-3 flex items-center justify-between">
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