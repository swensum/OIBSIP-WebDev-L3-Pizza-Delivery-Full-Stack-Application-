import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Inbox, Loader2 } from 'lucide-react'
import CategoryTabs from '../../components/CategoryTabs.jsx'
import AdminOrderCard from '../../components/admin/AdminOrderCard.jsx'
import { useAdminOrders } from '../../lib/adminQueries.js'

const ACTIVE = ['received', 'kitchen', 'delivery']

const TABS = [
  { key: 'active', label: 'Active', match: (o) => ACTIVE.includes(o.status) },
  { key: 'received', label: 'New', match: (o) => o.status === 'received' },
  { key: 'kitchen', label: 'Kitchen', match: (o) => o.status === 'kitchen' },
  { key: 'delivery', label: 'Delivery', match: (o) => o.status === 'delivery' },
  { key: 'delivered', label: 'Delivered', match: (o) => o.status === 'delivered' },
  { key: 'all', label: 'All', match: () => true },
]

function Stat({ label, value, tone = '' }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-1 font-display text-3xl font-bold ${tone}`}>{value}</p>
    </div>
  )
}

export default function AdminOrders() {
  const { data, isLoading, isError, refetch } = useAdminOrders()
  const [tab, setTab] = useState('active')
  const [, setTick] = useState(0)

  // Re-render every minute so "5 min ago" stays current
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60_000)
    return () => clearInterval(t)
  }, [])

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading orders">
        <Loader2 size={36} className="animate-spin text-gold" aria-hidden />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Could not load the orders</h1>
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

  const orders = data ?? []
  const today = new Date().toDateString()
  const salesToday = orders
    .filter((o) => o.status !== 'cancelled' && new Date(o.createdAt).toDateString() === today)
    .reduce((sum, o) => sum + o.total, 0)

  const count = (key) => orders.filter(TABS.find((t) => t.key === key).match).length
  const tabs = TABS.map((t) => ({ key: t.key, label: count(t.key) > 0 ? `${t.label} (${count(t.key)})` : t.label }))

  // Newest orders first, except Kitchen and Delivery queues.
const oldestFirst = ['kitchen', 'delivery'].includes(tab)

const rows = orders
  .filter(TABS.find((t) => t.key === tab).match)
  .sort((a, b) =>
    oldestFirst
      ? new Date(a.createdAt) - new Date(b.createdAt)
      : new Date(b.createdAt) - new Date(a.createdAt)
  )
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Orders</h1>
        <p className="mt-1 text-muted">New orders appear here live. Move each one forward and the customer sees it instantly.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="New" value={count('received')} tone={count('received') ? 'text-tomato' : ''} />
        <Stat label="In kitchen" value={count('kitchen')} />
        <Stat label="On delivery" value={count('delivery')} />
        <Stat label="Sales today" value={`₹${salesToday}`} />
      </div>

      <CategoryTabs items={tabs} active={tab} onChange={setTab} />

      {rows.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {rows.map((order) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <AdminOrderCard order={order} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <Inbox className="text-muted" size={36} aria-hidden />
          <p className="mt-3 font-semibold">No orders here</p>
          <p className="text-sm text-muted">New orders will show up the moment a customer pays.</p>
        </div>
      )}
    </div>
  )
}