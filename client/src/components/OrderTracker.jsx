import { motion, useReducedMotion } from 'framer-motion'
import { Bike, Check, ChefHat, ClipboardCheck } from 'lucide-react'
import { STATUS_FLOW, statusMessage } from '../store/orderStore.js'

const STEPS = [
  { key: 'received', label: 'Order Received', icon: ClipboardCheck },
  { key: 'kitchen', label: 'In Kitchen', icon: ChefHat },
  { key: 'delivery', label: 'Sent to Delivery', icon: Bike },
]

export default function OrderTracker({ status, mode = 'delivery', showMessage = true }) {
  const reduce = useReducedMotion()
  const current = STATUS_FLOW.indexOf(status)
  const delivered = status === 'delivered'
  const fill = (Math.min(current, 2) / 2) * 100

  return (
    <div>
      <ol className="relative grid grid-cols-3" aria-label="Order progress">
        {/* Track line runs from the first circle's center to the last one's */}
        <span className="absolute left-[16.667%] right-[16.667%] top-5 h-1 -translate-y-1/2 rounded bg-line" aria-hidden>
          <motion.span
            className="block h-full rounded bg-basil"
            initial={false}
            animate={{ width: `${fill}%` }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          />
        </span>

        {STEPS.map(({ key, label, icon: Icon }, i) => {
          const done = delivered || i < current
          const active = !delivered && i === current
          return (
            <li key={key} className="relative flex flex-col items-center text-center" aria-current={active ? 'step' : undefined}>
              <span
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors duration-500 ${
                  done
                    ? 'border-basil bg-basil text-white'
                    : active
                      ? 'border-tomato bg-tomato text-white'
                      : 'border-line bg-surface text-muted'
                }`}
              >
                {active && !reduce && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-tomato"
                    animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
                    transition={{ repeat: Infinity, duration: 1.6, ease: 'easeOut' }}
                    aria-hidden
                  />
                )}
                {done ? <Check size={18} strokeWidth={3} aria-hidden /> : <Icon size={18} aria-hidden />}
              </span>
              <span className={`mt-2 text-xs font-semibold sm:text-sm ${active || done ? 'text-ink' : 'text-muted'}`}>
                {label}
              </span>
            </li>
          )
        })}
      </ol>

      {showMessage && (
        <p className="mt-4 text-center text-sm text-muted" aria-live="polite">
          {statusMessage(status, mode)}
        </p>
      )}
    </div>
  )
}