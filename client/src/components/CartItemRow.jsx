import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCartStore } from '../store/cartStore.js'

export default function CartItemRow({ item }) {
  const changeQty = useCartStore((s) => s.changeQty)
  const removeItem = useCartStore((s) => s.removeItem)

  const qtyBtn =
    'flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink'

  return (
    <li className="flex gap-3 rounded-2xl border border-line bg-bg p-3">
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
        {item.image ? (
          <img src={item.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold/40 via-tomato/40 to-tomato/70 text-2xl"
            aria-hidden
          >
            🍕
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold leading-tight">{item.name}</p>
            {item.details ? (
  <>
    <p className="line-clamp-2 text-xs text-muted">{item.details}</p>
    <p className="text-xs text-muted">₹{item.unitPrice} each</p>
  </>
) : (
  <p className="text-xs text-muted">Size {item.size} · ₹{item.unitPrice} each</p>
)}
          </div>
          <button
            onClick={() => removeItem(item.key)}
            aria-label={`Remove ${item.name} (${item.size})`}
            className="text-muted transition-colors hover:text-tomato"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center rounded-full border border-line bg-surface p-0.5">
            <button onClick={() => changeQty(item.key, -1)} aria-label="Decrease quantity" className={qtyBtn}>
              <Minus size={14} />
            </button>
            <span className="w-7 text-center text-sm font-semibold" aria-live="polite">
              {item.qty}
            </span>
            <button onClick={() => changeQty(item.key, 1)} aria-label="Increase quantity" className={qtyBtn}>
              <Plus size={14} />
            </button>
          </div>
          <p className="font-bold">₹{item.unitPrice * item.qty}</p>
        </div>
      </div>
    </li>
  )
}