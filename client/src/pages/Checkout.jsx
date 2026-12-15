import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Bike, Loader2, Lock, Store } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCartStore } from '../store/cartStore.js'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { loadRazorpay } from '../lib/razorpay.js'
import { apiDetails, apiMessage } from '../lib/apiError.js'
import CartItemRow from '../components/CartItemRow.jsx'
import PriceBreakdown from '../components/PriceBreakdown.jsx'

const MODES = [
  { key: 'delivery', label: 'Delivery', icon: Bike },
  { key: 'pickup', label: 'Pickup', icon: Store },
]

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-tomato">{error}</span>}
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-gold focus:ring-2 focus:ring-gold/25'

export default function Checkout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const items = useCartStore((s) => s.items)
  const mode = useCartStore((s) => s.mode)
  const setMode = useCartStore((s) => s.setMode)
  const clear = useCartStore((s) => s.clear)

  const [form, setForm] = useState({ name: user?.name || '', phone: '', address: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [paying, setPaying] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Please enter your name'
    if (!/^\d{10}$/.test(form.phone.trim())) e.phone = 'Enter a 10-digit phone number'
    if (mode === 'delivery' && form.address.trim().length < 8) e.address = 'Please enter a full delivery address'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // Only ids, sizes and quantities go to the server. It works out every price itself.
  const buildPayload = () => ({
    mode,
    customer: {
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: mode === 'delivery' ? form.address.trim() : '',
      notes: form.notes.trim(),
    },
    items: items.map((i) =>
      i.config
        ? { kind: 'custom', config: i.config, qty: i.qty }
        : { kind: 'house', pizza: i.pizzaId, size: i.size, qty: i.qty },
    ),
  })

  // Called by Razorpay after the customer pays
  const confirmPayment = async (response) => {
    try {
      const { data } = await api.post('/orders/verify', {
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      })
      clear()
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success(`Order #${data.order.id} confirmed!`)
      navigate('/app/orders')
    } catch (err) {
      if (err.response?.status === 409) {
        // Something sold out while paying: order cancelled and refunded by the server
        toast.error(apiMessage(err), { duration: 7000 })
      } else {
        toast.error('We could not confirm your payment yet. Please check My orders in a moment.', { duration: 7000 })
        navigate('/app/orders')
      }
    } finally {
      setPaying(false)
    }
  }

  const handlePay = async () => {
    if (paying || !validate()) return
    setPaying(true)

    let created
    try {
      if (!(await loadRazorpay())) {
        toast.error('Could not load the payment window. Please check your connection.')
        return setPaying(false)
      }
      created = (await api.post('/orders', buildPayload())).data
    } catch (err) {
      const details = apiDetails(err)
      if (err.response?.status === 400 && details) {
        setErrors({ name: details['customer.name'], phone: details['customer.phone'], address: details['customer.address'] })
        toast.error(details.items || 'Please check your details')
      } else {
        toast.error(apiMessage(err))
      }
      return setPaying(false)
    }

    const { razorpay, orderNumber } = created
    const popup = new window.Razorpay({
      key: razorpay.keyId,
      amount: razorpay.amount,
      currency: razorpay.currency,
      order_id: razorpay.orderId,
      name: 'Forno',
      description: `Order ${orderNumber}`,
      prefill: { name: form.name.trim(), contact: form.phone.trim(), email: user?.email },
      theme: { color: '#e63b2e' },
      handler: confirmPayment,
      modal: {
        ondismiss: () => {
          setPaying(false)
          toast('Payment cancelled. Your cart is safe.', { icon: 'ℹ️' })
        },
      },
    })
    popup.on('payment.failed', (res) => {
      toast.error(res.error?.description || 'Payment failed. Please try again.')
      setPaying(false)
    })
    popup.open()
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Nothing to checkout yet</h1>
        <p className="mt-2 text-muted">Your cart is empty. Pick a pizza first.</p>
        <Link
          to="/app"
          className="mt-6 rounded-full bg-tomato px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
        >
          Browse pizzas
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-bold">Order summary</h1>
      <p className="mt-1 text-muted">Review your order before paying.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-4 font-display text-xl font-bold">Your items</h2>
            <ul className="space-y-3">
              {items.map((item) => (
                <CartItemRow key={item.key} item={item} />
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-4 font-display text-xl font-bold">How do you want it?</h2>

            <div className="mb-5 inline-flex rounded-full border border-line bg-bg p-1">
              {MODES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  aria-pressed={mode === key}
                  className={`relative flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                    mode === key ? 'text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {mode === key && (
                    <motion.span
                      layoutId="mode-pill"
                      className="absolute inset-0 rounded-full bg-tomato shadow-lg shadow-tomato/30"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon size={16} className="relative z-10" aria-hidden />
                  <span className="relative z-10">{label}</span>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}>
                <input className={inputCls} value={form.name} onChange={update('name')} placeholder="Your name" />
              </Field>
              <Field label="Phone number" error={errors.phone}>
                <input
                  className={inputCls}
                  value={form.phone}
                  onChange={update('phone')}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                />
              </Field>
            </div>

            {mode === 'delivery' ? (
              <div className="mt-4">
                <Field label="Delivery address" error={errors.address}>
                  <textarea
                    className={`${inputCls} resize-none`}
                    rows={3}
                    value={form.address}
                    onChange={update('address')}
                    placeholder="House no, street, area, landmark"
                  />
                </Field>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-surface-2 p-3 text-sm text-muted">
                Pick up your order at the Forno counter once the status shows ready.
              </p>
            )}

            <div className="mt-4">
              <Field label="Note for the kitchen (optional)">
                <input
                  className={inputCls}
                  value={form.notes}
                  onChange={update('notes')}
                  placeholder="e.g. less spicy, extra cheese"
                />
              </Field>
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="mb-4 font-display text-xl font-bold">Price details</h2>
          <PriceBreakdown />
          <button
            onClick={handlePay}
            disabled={paying}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-tomato font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {paying ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Lock size={16} aria-hidden />}
            {paying ? 'Processing...' : 'Pay securely'}
          </button>
          <p className="mt-3 text-center text-xs text-muted">Payments are processed by Razorpay.</p>
        </aside>
      </div>
    </div>
  )
}