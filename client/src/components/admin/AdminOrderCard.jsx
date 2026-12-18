import { Bike, CheckCheck, ChefHat, Loader2, MapPin, Phone, Store } from 'lucide-react'
import toast from 'react-hot-toast'
import OrderTracker from '../OrderTracker.jsx'
import { useUpdateOrderStatus } from '../../lib/adminQueries.js'
import { apiMessage } from '../../lib/apiError.js'
import { STATUS_LABEL } from '../../lib/orderStatus.js'

const BADGE = {
  received: 'bg-gold/20 text-gold',
  kitchen: 'bg-tomato/15 text-tomato',
  delivery: 'bg-basil/15 text-basil',
  delivered: 'bg-surface-2 text-muted',
  cancelled: 'bg-surface-2 text-muted',
}

// The one button each order needs next
function nextAction(order) {
  const pickup = order.mode === 'pickup'
  switch (order.status) {
    case 'received':
      return { to: 'kitchen', label: 'Start cooking', icon: ChefHat }
    case 'kitchen':
      return { to: 'delivery', label: pickup ? 'Ready for pickup' : 'Send to delivery', icon: pickup ? Store : Bike }
    case 'delivery':
      return { to: 'delivered', label: pickup ? 'Mark picked up' : 'Mark delivered', icon: CheckCheck }
    default:
      return null
  }
}

export default function AdminOrderCard({ order }) {
  const update = useUpdateOrderStatus()
  const next = nextAction(order)
  const isNew = order.status === 'received'
  const ModeIcon = order.mode === 'pickup' ? Store : Bike
  const { customer } = order

  const advance = () =>
    update.mutate(
      { orderNumber: order.id, status: next.to },
      {
        onSuccess: () => toast.success(`Order #${order.id}: ${STATUS_LABEL[next.to]}`),
        onError: (err) => toast.error(apiMessage(err)),
      },
    )

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-line bg-surface p-5 ${
        isNew ? 'border-l-4 border-l-tomato' : ''
      }`}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-bold">#{order.id}</h3>
          <p
  className="mt-0.5 flex items-center gap-1.5 text-xs text-muted"
  title={new Date(order.createdAt).toLocaleString()}
>
  <ModeIcon size={14} aria-hidden />
  {order.mode === 'pickup' ? 'Pickup' : 'Delivery'}
  <span>·</span>
  {new Date(order.createdAt).toLocaleString('en-NP', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kathmandu',
  })}
</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE[order.status]}`}>
          {isNew ? 'New' : STATUS_LABEL[order.status]}
        </span>
      </header>

      {/* Customer */}
      <div className="mt-4 space-y-1.5 text-sm">
        <p className="font-semibold">{customer.name}</p>
        <a href={`tel:${customer.phone}`} className="flex items-center gap-2 text-muted transition-colors hover:text-gold">
          <Phone size={14} aria-hidden />
          {customer.phone}
        </a>
        {order.mode === 'delivery' && customer.address && (
          <p className="flex items-start gap-2 text-muted">
            <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden />
            {customer.address}
          </p>
        )}
        {customer.notes && (
          <p className="rounded-xl bg-gold/10 px-3 py-2 text-ink">
            <span className="font-semibold">Kitchen note: </span>
            {customer.notes}
          </p>
        )}
      </div>

      {/* Items */}
      <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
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

      {/* Progress */}
      <div className="mt-4">
        {order.status === 'cancelled' ? (
          <p className="rounded-xl bg-surface-2 p-3 text-center text-sm text-muted">
            This order was cancelled{order.payment.status === 'refunded' ? ' and the payment was refunded.' : '.'}
          </p>
        ) : (
          <OrderTracker status={order.status} mode={order.mode} showMessage={false} />
        )}
      </div>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="text-lg font-bold">₹{order.total}</p>
          <p className="text-xs font-semibold text-muted">{order.payment.status === 'paid' ? 'Paid online' : order.payment.status}</p>
        </div>

        {next && (
          <button
            onClick={advance}
            disabled={update.isPending}
            className="flex items-center gap-2 rounded-full bg-tomato px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {update.isPending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <next.icon size={16} aria-hidden />}
            {next.label}
          </button>
        )}
      </footer>
    </article>
  )
}