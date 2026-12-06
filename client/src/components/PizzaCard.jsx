import { useState } from 'react'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCartStore } from '../store/cartStore.js'

const SIZES = ['S', 'M', 'L']

const tagStyle = {
  veg: 'bg-basil/15 text-basil',
  spicy: 'bg-tomato/15 text-tomato',
  bestseller: 'bg-gold/20 text-gold',
}
const tagLabel = { veg: 'Veg', spicy: 'Spicy', bestseller: 'Bestseller' }

export default function PizzaCard({ pizza }) {
  const [size, setSize] = useState('M')
  const addItem = useCartStore((s) => s.addItem)

  const handleAdd = () => {
    addItem(pizza, size)
    toast.success(`${pizza.name} (${size}) added to cart`)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-transform hover:-translate-y-1">
      {/* Image, or a warm gradient + emoji while image is null */}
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
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold/40 via-tomato/40 to-tomato/70 text-7xl"
            aria-hidden
          >
            🍕
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {pizza.tags.map((t) => (
            <span
              key={t}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${tagStyle[t] || 'bg-surface-2 text-muted'}`}
            >
              {tagLabel[t] || t}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-xl font-bold">{pizza.name}</h3>
        <p className="mt-1 flex-1 text-sm text-muted">{pizza.description}</p>

        {/* Size picker */}
        <div className="mt-4 flex gap-2" role="radiogroup" aria-label={`Size for ${pizza.name}`}>
          {SIZES.map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={size === s}
              onClick={() => setSize(s)}
              className={`h-9 flex-1 rounded-full border text-sm font-semibold transition-colors ${
                size === s
                  ? 'border-gold bg-gold/15 text-gold'
                  : 'border-line text-muted hover:text-ink'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xl font-bold">₹{pizza.prices[size]}</p>
          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 rounded-full bg-tomato px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
          >
            <Plus size={16} aria-hidden />
            Add
          </button>
        </div>
      </div>
    </article>
  )
}