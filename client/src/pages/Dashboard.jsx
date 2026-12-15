import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Pizza, SearchX } from 'lucide-react'
import PizzaCard from '../components/PizzaCard.jsx'

import CategoryTabs from '../components/CategoryTabs.jsx'
import OrderTracker from '../components/OrderTracker.jsx'
import { STATUS_LABEL } from '../lib/orderStatus.js'
import { useMyOrders, usePizzas } from '../lib/queries.js'
import { useAuth } from '../context/AuthContext.jsx'


export default function Dashboard() {
  const [params] = useSearchParams()
  const [active, setActive] = useState('all')
  const { user } = useAuth() 
 const { data: orders } = useMyOrders()
const activeOrder = orders?.find((o) => o.status !== 'delivered')
  const { data: pizzas, isLoading, isError, refetch } = usePizzas()
  const q = (params.get('q') || '').trim().toLowerCase()
  
  const visible = useMemo(
    () =>
      (pizzas ?? []).filter((p) => {
        const matchesFilter = active === 'all' || p.tags.includes(active)
        const matchesSearch =
          !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        return matchesFilter && matchesSearch
      }),
    [active, q, pizzas],
  )
  const filters = [
    { key: 'all', label: 'All' },
    { key: 'veg', label: 'Veg' },
    { key: 'spicy', label: 'Spicy' },
    { key: 'bestseller', label: 'Bestsellers' },
  ]
  
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-gradient-to-br from-tomato/20 via-surface to-gold/10 p-6 md:flex-row md:items-center md:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">
            Welcome back, {user?.name?.split(' ')[0]}
          </p>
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
          <CategoryTabs items={filters} active={active} onChange={setActive} />
        </div>

        {/* Grid */}

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-line bg-surface" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
            <p className="font-semibold">Could not load the menu</p>
            <p className="text-sm text-muted">Please check your connection and try again.</p>
            <button
              onClick={() => refetch()}
              className="mt-4 rounded-full bg-tomato px-5 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
            >
              Try again
            </button>
          </div>
        ) : visible.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

      {activeOrder && (
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold">Live order</p>
              <h2 className="font-display text-xl font-bold">
                #{activeOrder.id} · {STATUS_LABEL[activeOrder.status]}
              </h2>
            </div>
            <Link to="/app/orders" className="text-sm font-semibold text-gold underline-offset-4 hover:underline">
              View details
            </Link>
          </div>
          <OrderTracker status={activeOrder.status} mode={activeOrder.mode} />
        </section>
      )}
    </div>
  )
}