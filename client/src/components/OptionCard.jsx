import { Check } from 'lucide-react'

export default function OptionCard({ option, selected, onClick, multi, showFullPrice, disabled }) {
  return (
    <button
      type="button"
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`relative flex flex-col items-center rounded-2xl border p-4 text-center transition-all ${
        disabled
          ? 'cursor-not-allowed border-line bg-surface opacity-45'
          : selected
            ? 'border-tomato bg-tomato/10 shadow-lg shadow-tomato/10 hover:-translate-y-0.5'
            : 'border-line bg-surface hover:-translate-y-0.5 hover:border-gold'
      }`}
    >
      {selected && !disabled && (
        <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-tomato text-white">
          <Check size={12} strokeWidth={3} aria-hidden />
        </span>
      )}
      <span className="text-4xl" aria-hidden>
        {option.emoji}
      </span>
      <span className="mt-2 text-sm font-semibold leading-tight">{option.name}</span>
      <span className="mt-1 text-xs text-muted">
        {disabled ? 'Out of stock' : showFullPrice ? `₹${option.price}` : `+₹${option.price}`}
      </span>
    </button>
  )
}