import { Link } from 'react-router-dom'
import { Loader2, Receipt } from 'lucide-react'
import OrderCard from '../components/OrderCard.jsx'
import { useMyOrders } from '../lib/queries.js'

export default function Orders() {
  const { data: orders, isLoading, isError, refetch } = useMyOrders()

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
        <h1 className="font-display text-3xl font-bold">Could not load your orders</h1>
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

  if (orders.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <Receipt size={40} className="text-muted" aria-hidden />
        <h1 className="mt-3 font-display text-3xl font-bold">No orders yet</h1>
        <p className="mt-2 text-muted">Your orders and their live status will show up here.</p>
        <Link
          to="/app"
          className="mt-6 rounded-full bg-tomato px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
        >
          Browse pizzas
        </Link>
      </div>
    )
  }

  const active = orders.filter((o) => o.status !== 'delivered')
  const past = orders.filter((o) => o.status === 'delivered')

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold">My orders</h1>
        <p className="mt-1 text-muted">Track your pizza live, from the oven to your door.</p>
      </div>

      {active.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold">Active</h2>
          {active.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </section>
      )}

      {past.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold">Past orders</h2>
          {past.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </section>
      )}
    </div>
  )
}