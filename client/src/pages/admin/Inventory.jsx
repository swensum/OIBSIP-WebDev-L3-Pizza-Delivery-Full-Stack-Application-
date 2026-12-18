import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Loader2, Plus, SearchX } from 'lucide-react'
import CategoryTabs from '../../components/CategoryTabs.jsx'
import IngredientCard from '../../components/admin/IngredientCard.jsx'
import IngredientModal from '../../components/admin/IngredientModal.jsx'
import { useAdminIngredients } from '../../lib/adminQueries.js'
import { stockState } from '../../lib/stock.js'

const TYPE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'base', label: 'Bases' },
  { key: 'sauce', label: 'Sauces' },
  { key: 'cheese', label: 'Cheeses' },
  { key: 'veggie', label: 'Veggies' },
]

const RANK = { out: 0, low: 1, ok: 2 } // problems first

function Stat({ label, value, tone = '' }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  )
}

export default function Inventory() {
  const { data, isLoading, isError, refetch } = useAdminIngredients()
  const [type, setType] = useState('all')
  const [lowOnly, setLowOnly] = useState(false)
  const [modal, setModal] = useState(null) // null, or { ingredient } (ingredient = null means "add")

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading inventory">
        <Loader2 size={36} className="animate-spin text-gold" aria-hidden />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Could not load the inventory</h1>
        <p className="mt-2 text-muted">Please check your connection and try again.</p>
        <button
          onClick={() => refetch()}
          className="mt-6 rounded-full bg-tomato px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
        >
          Try again
        </button>
      </div>
    )
  }

  const list = data ?? []
  const counts = {
    total: list.length,
    low: list.filter((i) => stockState(i) === 'low').length,
    out: list.filter((i) => stockState(i) === 'out').length,
    hidden: list.filter((i) => !i.isActive).length,
  }

  const visible = list
    .filter((i) => (type === 'all' || i.type === type) && (!lowOnly || stockState(i) !== 'ok'))
    .sort((a, b) => RANK[stockState(a)] - RANK[stockState(b)])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Inventory</h1>
          <p className="mt-1 text-muted">Bases, sauces, cheeses and vegetables. Stock drops automatically with every order.</p>
        </div>
        <button
          onClick={() => setModal({ ingredient: null })}
          className="flex items-center gap-2 rounded-full bg-tomato px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-105"
        >
          <Plus size={16} aria-hidden />
          Add ingredient
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total items" value={counts.total} />
        <Stat label="Low stock" value={counts.low} tone={counts.low ? 'text-gold' : ''} />
        <Stat label="Out of stock" value={counts.out} tone={counts.out ? 'text-tomato' : ''} />
        <Stat label="Hidden" value={counts.hidden} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <CategoryTabs items={TYPE_TABS} active={type} onChange={setType} />
        <button
          onClick={() => setLowOnly((v) => !v)}
          aria-pressed={lowOnly}
          className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
            lowOnly ? 'border-gold bg-gold/15 text-gold' : 'border-line text-muted hover:text-ink'
          }`}
        >
          Low stock only
        </button>
      </div>

      {visible.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
            <IngredientCard key={item._id} item={item} onEdit={(ingredient) => setModal({ ingredient })} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <SearchX className="text-muted" size={36} aria-hidden />
          <p className="mt-3 font-semibold">{lowOnly ? 'Nothing is running low' : 'No ingredients here yet'}</p>
          <p className="text-sm text-muted">{lowOnly ? 'Everything is above its minimum.' : 'Use "Add ingredient" to create one.'}</p>
        </div>
      )}

      <AnimatePresence>
        {modal && <IngredientModal key={modal.ingredient?._id ?? 'new'} ingredient={modal.ingredient} onClose={() => setModal(null)} />}
      </AnimatePresence>
    </div>
  )
}