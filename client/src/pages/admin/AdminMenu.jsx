import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Loader2, Plus } from 'lucide-react'
import AdminPizzaCard from '../../components/admin/AdminPizzaCard.jsx'
import PizzaModal from '../../components/admin/PizzaModal.jsx'
import { useAdminPizzas } from '../../lib/adminQueries.js'

function Stat({ label, value, tone = '' }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  )
}

export default function AdminMenu() {
  const { data, isLoading, isError, refetch } = useAdminPizzas()
  const [modal, setModal] = useState(null) // null, or { pizza } (pizza = null means "add")

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading menu">
        <Loader2 size={36} className="animate-spin text-gold" aria-hidden />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Could not load the menu</h1>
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

  const pizzas = data ?? []
  const counts = {
    total: pizzas.length,
    available: pizzas.filter((p) => p.isActive && !p.soldOut).length,
    soldOut: pizzas.filter((p) => p.isActive && p.soldOut).length,
    hidden: pizzas.filter((p) => !p.isActive).length,
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Menu</h1>
          <p className="mt-1 text-muted">The house pizzas customers see on their dashboard.</p>
        </div>
        <button
          onClick={() => setModal({ pizza: null })}
          className="flex items-center gap-2 rounded-full bg-tomato px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-105"
        >
          <Plus size={16} aria-hidden />
          Add pizza
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Pizzas" value={counts.total} />
        <Stat label="Available" value={counts.available} tone="text-basil" />
        <Stat label="Sold out" value={counts.soldOut} tone={counts.soldOut ? 'text-tomato' : ''} />
        <Stat label="Hidden" value={counts.hidden} />
      </div>

      {pizzas.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pizzas.map((p) => (
            <AdminPizzaCard key={p._id} pizza={p} onEdit={(pizza) => setModal({ pizza })} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line py-16 text-center">
          <p className="font-semibold">No pizzas yet</p>
          <p className="text-sm text-muted">Use "Add pizza" to create your first one.</p>
        </div>
      )}

      <AnimatePresence>
        {modal && <PizzaModal key={modal.pizza?._id ?? 'new'} pizza={modal.pizza} onClose={() => setModal(null)} />}
      </AnimatePresence>
    </div>
  )
}