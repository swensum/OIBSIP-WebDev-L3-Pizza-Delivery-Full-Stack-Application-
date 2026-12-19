import { Pencil } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUpdatePizza } from '../../lib/adminQueries.js'
import { apiMessage } from '../../lib/apiError.js'

export default function AdminPizzaCard({ pizza, onEdit }) {
  const update = useUpdatePizza()

  const status = !pizza.isActive
    ? { label: 'Hidden', cls: 'bg-surface-2 text-muted' }
    : pizza.soldOut
      ? { label: 'Sold out', cls: 'bg-tomato/15 text-tomato' }
      : { label: 'Available', cls: 'bg-basil/15 text-basil' }

  const toggleVisible = () =>
    update.mutate(
      { id: pizza._id, changes: { isActive: !pizza.isActive } },
      {
        onSuccess: (p) => toast.success(`${p.name} is now ${p.isActive ? 'on the menu' : 'hidden'}`),
        onError: (err) => toast.error(apiMessage(err)),
      },
    )

  const { base, sauce, cheese, veggies } = pizza.recipe
  const recipe = [base, sauce, cheese, ...veggies].filter(Boolean).map((i) => i.name).join(' · ')

  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-surface ${pizza.isActive ? '' : 'opacity-70'}`}>
      <div className="relative aspect-[16/9] overflow-hidden">
        {pizza.image ? (
          <img src={pizza.image} alt={pizza.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold/40 via-tomato/40 to-tomato/70 text-5xl"
            aria-hidden
          >
            🍕
          </div>
        )}
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm ${status.cls}`}>
          {status.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold leading-tight">{pizza.name}</h3>
            {pizza.tags.length > 0 && <p className="mt-0.5 text-xs capitalize text-muted">{pizza.tags.join(' · ')}</p>}
          </div>
          <button
            onClick={() => onEdit(pizza)}
            aria-label={`Edit ${pizza.name}`}
            title="Edit"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-gold"
          >
            <Pencil size={15} aria-hidden />
          </button>
        </div>

        <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-muted">{pizza.description}</p>
        <p className="mt-2 line-clamp-2 text-xs text-muted">
          <span className="font-semibold text-ink">Recipe: </span>
          {recipe || 'Not set'}
        </p>

        <div className="mt-3 flex gap-2 text-sm">
          {['S', 'M', 'L'].map((s) => (
            <span key={s} className="rounded-full border border-line px-3 py-1">
              <span className="text-muted">{s}</span> ₹{pizza.prices[s]}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <span className="text-sm font-medium">On the menu</span>
          <button
            role="switch"
            aria-checked={pizza.isActive}
            aria-label={`Show ${pizza.name} on the customer menu`}
            onClick={toggleVisible}
            disabled={update.isPending}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${pizza.isActive ? 'bg-basil' : 'bg-line'}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${pizza.isActive ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>
      </div>
    </article>
  )
}