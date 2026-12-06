import { useState } from 'react'
import { motion } from 'framer-motion'

export default function CategoryTabs({ items, active, onChange }) {
  const [hovered, setHovered] = useState(null)

  // The highlight sits on the hovered tab, or on the selected tab when not hovering.
  const highlighted = hovered ?? active

  return (
    <div
      role="tablist"
      aria-label="Filter pizzas"
      onMouseLeave={() => setHovered(null)}
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 shadow-inner"
    >
      {items.map((f) => {
        const isHighlighted = highlighted === f.key
        return (
          <button
            key={f.key}
            role="tab"
            aria-selected={active === f.key}
            onClick={() => onChange(f.key)}
            onMouseEnter={() => setHovered(f.key)}
            onFocus={() => setHovered(f.key)}
            onBlur={() => setHovered(null)}
            className={`relative shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              isHighlighted ? 'text-white' : 'text-muted'
            }`}
          >
            {isHighlighted && (
              <motion.span
                layoutId="category-highlight"
                className="absolute inset-0 rounded-full bg-tomato shadow-lg shadow-tomato/30"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{f.label}</span>
          </button>
        )
      })}
    </div>
  )
}