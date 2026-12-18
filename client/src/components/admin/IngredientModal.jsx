import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCreateIngredient, useUpdateIngredient } from '../../lib/adminQueries.js'
import { apiDetails, apiMessage } from '../../lib/apiError.js'
import { TYPE_LABEL } from '../../lib/stock.js'

const inputCls =
  'w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-gold focus:ring-2 focus:ring-gold/25'

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const isWhole = (s) => /^\d+$/.test(s.trim())
const isMoney = (s) => /^\d+(\.\d{1,2})?$/.test(s.trim())

function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-tomato">{error}</span>}
    </label>
  )
}

export default function IngredientModal({ ingredient, onClose }) {
  const isEdit = Boolean(ingredient)
  const create = useCreateIngredient()
  const update = useUpdateIngredient()
  const saving = create.isPending || update.isPending

  const [form, setForm] = useState({
    type: ingredient?.type ?? 'base',
    slug: '',
    name: ingredient?.name ?? '',
    emoji: ingredient?.emoji ?? '🍕',
    price: String(ingredient?.price ?? ''),
    stock: String(ingredient?.stock ?? 0),
    threshold: String(ingredient?.threshold ?? 20),
    isActive: ingredient?.isActive ?? true,
  })
  const [slugTouched, setSlugTouched] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((er) => (er[field] ? { ...er, [field]: undefined } : er))
  }

  const onName = (value) => {
    set('name', value)
    if (!isEdit && !slugTouched) setForm((f) => ({ ...f, name: value, slug: slugify(value) }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const name = form.name.trim()
    const emoji = form.emoji.trim() || '🍕'
    const err = {}
    if (!name) err.name = 'Name is required'
    if (!isMoney(form.price)) err.price = 'Enter a price, e.g. 25 or 25.50'
    if (!isWhole(form.stock)) err.stock = 'Enter a whole number (0 or more)'
    if (!isWhole(form.threshold)) err.threshold = 'Enter a whole number (0 or more)'
    if (!isEdit && !/^[a-z0-9-]+$/.test(form.slug)) err.slug = 'Use lowercase letters, numbers and dashes'
    setErrors(err)
    if (Object.keys(err).length) return

    const price = Number(form.price)
    const stock = Number(form.stock)
    const threshold = Number(form.threshold)

    try {
      if (isEdit) {
        // Send only what changed, so stock changed by orders in the meantime is never overwritten
        const changes = {}
        if (name !== ingredient.name) changes.name = name
        if (emoji !== ingredient.emoji) changes.emoji = emoji
        if (price !== ingredient.price) changes.price = price
        if (stock !== ingredient.stock) changes.stock = stock
        if (threshold !== ingredient.threshold) changes.threshold = threshold
        if (form.isActive !== ingredient.isActive) changes.isActive = form.isActive
        if (Object.keys(changes).length === 0) return onClose()

        await update.mutateAsync({ id: ingredient._id, changes })
        toast.success(`${name} updated`)
      } else {
        await create.mutateAsync({ type: form.type, slug: form.slug, name, emoji, price, stock, threshold })
        toast.success(`${name} added`)
      }
      onClose()
    } catch (error) {
      const details = apiDetails(error)
      if (error.response?.status === 409) setErrors({ slug: apiMessage(error) })
      else if (error.response?.status === 400 && details) setErrors(details)
      else toast.error(apiMessage(error))
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="ingredient-modal-title"
        onSubmit={submit}
        noValidate
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl"
        initial={{ scale: 0.95, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 12 }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="ingredient-modal-title" className="font-display text-2xl font-bold">
            {isEdit ? `Edit ${ingredient.name}` : 'Add ingredient'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {!isEdit && (
            <Field label="Type">
              <select className={inputCls} value={form.type} onChange={(e) => set('type', e.target.value)}>
                {Object.entries(TYPE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Name" error={errors.name}>
            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => onName(e.target.value)}
              placeholder="e.g. Garlic Herb"
              autoFocus
            />
          </Field>

          {!isEdit && (
            <Field label="ID (slug)" error={errors.slug} hint="Created from the name. It cannot be changed later.">
              <input
                className={inputCls}
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', e.target.value.toLowerCase())
                }}
                placeholder="garlic-herb"
              />
            </Field>
          )}

          <Field label="Emoji">
            <input className={inputCls} value={form.emoji} onChange={(e) => set('emoji', e.target.value)} maxLength={8} />
          </Field>

          <Field label="Price (₹)" error={errors.price}>
            <input className={inputCls} value={form.price} onChange={(e) => set('price', e.target.value)} inputMode="decimal" placeholder="25" />
          </Field>

          <Field label={isEdit ? 'Stock (exact number)' : 'Starting stock'} error={errors.stock}>
            <input className={inputCls} value={form.stock} onChange={(e) => set('stock', e.target.value)} inputMode="numeric" />
          </Field>

          <Field label="Minimum stock" error={errors.threshold} hint="An alert email is sent when stock falls below this.">
            <input className={inputCls} value={form.threshold} onChange={(e) => set('threshold', e.target.value)} inputMode="numeric" />
          </Field>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-surface-2 p-3">
          <div>
            <p className="text-sm font-semibold">Show on the customer menu</p>
            <p className="text-xs text-muted">Turn off to hide it without deleting.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.isActive}
            aria-label="Show on the customer menu"
            onClick={() => set('isActive', !form.isActive)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${form.isActive ? 'bg-basil' : 'bg-line'}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${form.isActive ? 'left-[22px]' : 'left-0.5'}`}
            />
          </button>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-tomato px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {saving && <Loader2 size={16} className="animate-spin" aria-hidden />}
            {isEdit ? 'Save changes' : 'Add ingredient'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  )
}