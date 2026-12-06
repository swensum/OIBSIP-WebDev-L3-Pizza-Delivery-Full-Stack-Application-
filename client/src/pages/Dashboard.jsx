import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Pizza, SearchX } from 'lucide-react'
import PizzaCard from '../components/PizzaCard.jsx'
import { filters, pizzas } from '../data/pizzas.js'

export default function Dashboard() {
  const [params] = useSearchParams()
  const [active, setActive] = useState('all')
  const q = (params.get('q') || '').trim().toLowerCase()

  const visible = useMemo(
    () =>
      pizzas.filter((p) => {
        const matchesFilter = active === 'all' || p.tags.includes(active)
        const matchesSearch =
          !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        return matchesFilter && matchesSearch
      }),
    [active, q],
  )

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-gradient-to-br from-tomato/20 via-surface to-gold/10 p-6 md:flex-row md:items-center md:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">Welcome back</p>
          <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">What are you craving today?</h1>
          <p className="mt-2 max-w-md text-muted">
            Pick a house favourite below, or design your own from base to toppings.
          </p>
        </div>
        <Link
          to="/app/build"
          className="flex items-center gap-2 rounded-full bg-tomato px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
        >
          <Pizza size={18} aria-hidden />
          Build your own
        </Link>
      </section>

      {/* Filters */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Our pizzas</h2>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter pizzas">
            {filters.map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={active === f.key}
                onClick={() => setActive(f.key)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  active === f.key
                    ? 'border-tomato bg-tomato text-white'
                    : 'border-line text-muted hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {visible.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <PizzaCard pizza={p} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
            <SearchX className="text-muted" size={36} aria-hidden />
            <p className="mt-3 font-semibold">No pizzas found</p>
            <p className="text-sm text-muted">Try a different search or filter.</p>
          </div>
        )}
      </section>

      {/* Placeholder for Phase 5: live order tracker */}
      <section className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
        Your live order status will appear here (Order Received → In Kitchen → Sent to Delivery).
      </section>
    </div>
  )
}