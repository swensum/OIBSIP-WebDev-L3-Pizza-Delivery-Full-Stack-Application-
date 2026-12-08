import { Bike, Store } from 'lucide-react'
import OrderTracker from './OrderTracker.jsx'
import { STATUS_LABEL, useOrderStore } from '../store/orderStore.js'

const badge = {
  received: 'bg-gold/20 text-gold',
  kitchen: 'bg-tomato/15 text-tomato',
  delivery: 'bg-basil/15 text-basil',
  delivered: 'bg-surface-2 text-muted',
}

export default function OrderCard({ order }) {
  const advance = useOrderStore((s) => s.advance)
  const ModeIcon = order.mode === 'pickup' ? Store : Bike
  const when = new Date(order.createdAt).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <article className="rounded-2xl border border-line bg-surface p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold">Order #{order.id}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
            <ModeIcon size={14} aria-hidden />
            {order.mode === 'pickup' ? 'Pickup' : 'Delivery'} · {when}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge[order.status]}`}>
          {STATUS_LABEL[order.status]}
        </span>
      </header>

      <div className="mt-6">
        <OrderTracker status={order.status} mode={order.mode} />
      </div>

      <ul className="mt-6 divide-y divide-line border-t border-line text-sm">
        {order.items.map((item, i) => (
          <li key={i} className="flex justify-between gap-4 py-2.5">
            <div className="min-w-0">
              <p className="font-semibold">
                {item.qty} × {item.name}
                {!item.details && <span className="font-normal text-muted"> ({item.size})</span>}
              </p>
              {item.details && <p className="line-clamp-2 text-xs text-muted">{item.details}</p>}
            </div>
            <span className="shrink-0 text-muted">₹{item.unitPrice * item.qty}</span>
          </li>
        ))}
      </ul>

      <footer className="flex items-center justify-between border-t border-line pt-4">
        <span className="text-sm text-muted">Total paid</span>
        <span className="text-lg font-bold">₹{order.total}</span>
      </footer>

      {/* DEMO ONLY: simulates the admin changing the status. Remove with sockets. */}
      {order.status !== 'delivered' && (
        <button
          onClick={() => advance(order.id)}
          className="mt-4 w-full rounded-full border border-dashed border-line py-2 text-xs font-semibold text-muted transition-colors hover:border-gold hover:text-gold"
        >
          Demo: move to next status
        </button>
      )}
    </article>
  )
}