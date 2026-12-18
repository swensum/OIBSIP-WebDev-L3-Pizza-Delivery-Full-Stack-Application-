import { Minus, Pencil, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUpdateIngredient } from '../../lib/adminQueries.js'
import { apiMessage } from '../../lib/apiError.js'
import { stockState, TYPE_LABEL } from '../../lib/stock.js'

const BADGE = {
  ok: { label: 'In stock', cls: 'bg-basil/15 text-basil', bar: 'bg-basil' },
  low: { label: 'Low stock', cls: 'bg-gold/20 text-gold', bar: 'bg-gold' },
  out: { label: 'Out of stock', cls: 'bg-tomato/15 text-tomato', bar: 'bg-tomato' },
}

const quickBtn =
  'flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-line text-sm font-semibold text-muted transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-muted'

export default function IngredientCard({ item, onEdit }) {
  const update = useUpdateIngredient()
  const state = stockState(item)
  const badge = BADGE[state]
  const busy = update.isPending

  // Bar: the marker in the middle is the minimum level
  const pct = item.threshold > 0 ? Math.min(100, (item.stock / (item.threshold * 2)) * 100) : item.stock > 0 ? 100 : 0

  const adjust = (delta) =>
    update.mutate({ id: item._id, changes: { stockDelta: delta } }, { onError: (err) => toast.error(apiMessage(err)) })

  return (
    <article className={`flex flex-col rounded-2xl border border-line bg-surface p-4 ${item.isActive ? '' : 'opacity-60'}`}>
      <header className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-2xl" aria-hidden>
          {item.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold leading-tight">{item.name}</h3>
          <p className="text-xs text-muted">
            {TYPE_LABEL[item.type]} · ₹{item.price}
          </p>
        </div>
        <button
          onClick={() => onEdit(item)}
          aria-label={`Edit ${item.name}`}
          title="Edit"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-gold"
        >
          <Pencil size={15} aria-hidden />
        </button>
      </header>

      <div className="mt-4 flex items-end justify-between">
        <p>
          <span className="font-display text-3xl font-bold">{item.stock}</span>
          <span className="ml-1 text-sm text-muted">units</span>
        </p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
      </div>

      <div
        className="relative mt-3 h-2 rounded-full bg-surface-2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={item.threshold * 2}
        aria-valuenow={item.stock}
        aria-label={`${item.name} stock level`}
      >
        <div className={`h-full rounded-full transition-all duration-500 ${badge.bar}`} style={{ width: `${pct}%` }} />
        {item.threshold > 0 && <span className="absolute left-1/2 top-[-3px] h-[14px] w-0.5 bg-ink/40" aria-hidden />}
      </div>
      <p className="mt-1.5 text-xs text-muted">Minimum: {item.threshold}</p>

      {!item.isActive && <p className="mt-2 text-xs font-semibold text-muted">Hidden from the customer menu</p>}

      <div className="mt-4 flex gap-2">
        <button onClick={() => adjust(-10)} disabled={busy || item.stock < 10} className={quickBtn} aria-label="Remove 10 units">
          <Minus size={14} aria-hidden />
          10
        </button>
        <button onClick={() => adjust(10)} disabled={busy} className={quickBtn} aria-label="Add 10 units">
          <Plus size={14} aria-hidden />
          10
        </button>
        <button onClick={() => adjust(50)} disabled={busy} className={quickBtn} aria-label="Add 50 units">
          <Plus size={14} aria-hidden />
          50
        </button>
      </div>
    </article>
  )
}