import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import PizzaPreview from '../PizzaPreview.jsx'
import { useAdminIngredients, useCreatePizza, useUpdatePizza } from '../../lib/adminQueries.js'
import { apiDetails, apiMessage } from '../../lib/apiError.js'
import { api } from '../../lib/api.js'

const inputCls =
    'w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-gold focus:ring-2 focus:ring-gold/25'

const TAGS = [
    { key: 'veg', label: 'Veg' },
    { key: 'spicy', label: 'Spicy' },
    { key: 'bestseller', label: 'Bestseller' },
]

const isMoney = (s) => /^\d+(\.\d{1,2})?$/.test(s.trim()) && Number(s) > 0

function Field({ label, error, hint, children }) {
    return (
        <div>
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            {children}
            {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
            {error && <span className="mt-1 block text-xs text-tomato">{error}</span>}
        </div>
    )
}

export default function PizzaModal({ pizza, onClose }) {
    const isEdit = Boolean(pizza)
    const { data: ingredients } = useAdminIngredients()
    const create = useCreatePizza()
    const update = useUpdatePizza()
    const saving = create.isPending || update.isPending

    const [form, setForm] = useState({
        name: pizza?.name ?? '',
        description: pizza?.description ?? '',
        tags: pizza?.tags ?? [],
        prices: {
            S: String(pizza?.prices.S ?? ''),
            M: String(pizza?.prices.M ?? ''),
            L: String(pizza?.prices.L ?? ''),
        },
        image: pizza?.image ?? '',
        base: pizza?.recipe.base?._id ?? '',
        sauce: pizza?.recipe.sauce?._id ?? '',
        cheese: pizza?.recipe.cheese?._id ?? '',
        veggies: pizza?.recipe.veggies.map((v) => v._id) ?? [],
        isActive: pizza?.isActive ?? true,
    })
    const [errors, setErrors] = useState({})
    const [selectedImage, setSelectedImage] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [previewUrl, setPreviewUrl] = useState('')

    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose()
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onClose])

    useEffect(() => {
        if (!selectedImage) {
            setPreviewUrl('')
            return
        }

        const url = URL.createObjectURL(selectedImage)
        setPreviewUrl(url)

        return () => URL.revokeObjectURL(url)
    }, [selectedImage])
    const set = (field, value) => {
        setForm((f) => ({ ...f, [field]: value }))
        setErrors((er) => (er[field] ? { ...er, [field]: undefined } : er))
    }
    const setPrice = (size, value) => {
        setForm((f) => ({ ...f, prices: { ...f.prices, [size]: value } }))
        setErrors((er) => (er.prices ? { ...er, prices: undefined } : er))
    }
    const toggle = (field, id) =>
        set(field, form[field].includes(id) ? form[field].filter((x) => x !== id) : [...form[field], id])

    // Options per recipe slot: active ingredients, plus whatever is already chosen
    const options = (type, chosen) =>
        (ingredients ?? []).filter((i) => i.type === type && (i.isActive || chosen.includes(i._id)))

    const slugOf = (id) => ingredients?.find((i) => i._id === id)?.slug



    const submit = async (e) => {
        e.preventDefault()

        const name = form.name.trim()
        const description = form.description.trim()
        let image = form.image.trim()

        const err = {}

        if (name.length < 2) err.name = 'Name is too short'
        if (description.length < 5) err.description = 'Add a short description'
        if (!['S', 'M', 'L'].every((s) => isMoney(form.prices[s]))) {
            err.prices = 'Enter a price for every size'
        }
        if (image && !/^(\/|https?:\/\/)/.test(image)) {
            err.image = 'Use a link that starts with / or https://'
        }
        if (!form.base) err.base = 'Choose a base'
        if (!form.sauce) err.sauce = 'Choose a sauce'
        if (!form.cheese) err.cheese = 'Choose a cheese'

        setErrors(err)
        if (Object.keys(err).length) return

        const prices = {
            S: Number(form.prices.S),
            M: Number(form.prices.M),
            L: Number(form.prices.L),
        }

        const recipe = {
            base: form.base,
            sauce: form.sauce,
            cheese: form.cheese,
            veggies: form.veggies,
        }

        try {
            // Automatically upload the selected image before saving the pizza.
            if (selectedImage) {
                const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

                if (!allowedTypes.includes(selectedImage.type)) {
                    toast.error('Only JPG, PNG, and WebP images are allowed.')
                    return
                }

                if (selectedImage.size > 5 * 1024 * 1024) {
                    toast.error('Image must be smaller than 5 MB.')
                    return
                }

                const formData = new FormData()
                formData.append('image', selectedImage)

                setUploading(true)

                try {
                    const response = await api.post('/admin/upload', formData)
                    image = response.data.image
                } finally {
                    setUploading(false)
                }
            }

            if (isEdit) {
                const changes = {}

                const sameList = (a, b) =>
                    [...a].sort().join() === [...b].sort().join()

                if (name !== pizza.name) changes.name = name
                if (description !== pizza.description) changes.description = description
                if (!sameList(form.tags, pizza.tags)) changes.tags = form.tags
                if (['S', 'M', 'L'].some((s) => prices[s] !== pizza.prices[s])) {
                    changes.prices = prices
                }
                if (image !== (pizza.image ?? '')) changes.image = image
                if (form.isActive !== pizza.isActive) changes.isActive = form.isActive

                const old = pizza.recipe

                if (
                    form.base !== old.base?._id ||
                    form.sauce !== old.sauce?._id ||
                    form.cheese !== old.cheese?._id ||
                    !sameList(form.veggies, old.veggies.map((v) => v._id))
                ) {
                    changes.recipe = recipe
                }

                if (Object.keys(changes).length === 0) return onClose()

                await update.mutateAsync({ id: pizza._id, changes })
                toast.success(`${name} updated`)
            } else {
                await create.mutateAsync({
                    name,
                    description,
                    tags: form.tags,
                    prices,
                    image,
                    recipe,
                    isActive: form.isActive,
                })

                toast.success(`${name} added to the menu`)
            }

            onClose()
        } catch (error) {
            const details = apiDetails(error)

            if (error.response?.status === 409) {
                setErrors({ name: apiMessage(error) })
            } else if (error.response?.status === 400 && details) {
                setErrors({
                    ...details,
                    prices:
                        details['prices.S'] ??
                        details['prices.M'] ??
                        details['prices.L'] ??
                        details.prices,
                    base: details['recipe.base'],
                    sauce: details['recipe.sauce'],
                    cheese: details['recipe.cheese'],
                })

                if (!Object.keys(details).length || details['']) {
                    toast.error(apiMessage(error))
                }
            } else {
                toast.error(apiMessage(error))
            }
        }
    }


    const select = (field, type, label) => (
        <Field label={label} error={errors[field]}>
            <select className={inputCls} value={form[field]} onChange={(e) => set(field, e.target.value)}>
                <option value="">Choose...</option>
                {options(type, [form[field]]).map((i) => (
                    <option key={i._id} value={i._id}>
                        {i.emoji} {i.name}
                    </option>
                ))}
            </select>
        </Field>
    )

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
                aria-labelledby="pizza-modal-title"
                onSubmit={submit}
                noValidate
                className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl"
                initial={{ scale: 0.95, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 12 }}
            >
                <div className="mb-5 flex items-center justify-between">
                    <h2 id="pizza-modal-title" className="font-display text-2xl font-bold">
                        {isEdit ? `Edit ${pizza.name}` : 'Add pizza'}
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

                <div className="grid gap-6 md:grid-cols-[220px_1fr]">
                    {/* Live preview of the recipe */}
                    <div className="hidden md:block">
                        <div className="sticky top-0 rounded-2xl border border-line bg-bg p-3">
                            <PizzaPreview
                                baseId={slugOf(form.base)}
                                sauceId={slugOf(form.sauce)}
                                cheeseId={slugOf(form.cheese)}
                                veggieIds={form.veggies.map(slugOf).filter(Boolean)}
                            />
                            <p className="mt-2 text-center text-xs text-muted">Recipe preview</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Field label="Name" error={errors.name}>
                            <input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Veggie Supreme" autoFocus />
                        </Field>

                        <Field label="Description" error={errors.description} hint="Shown on the pizza card (two lines).">
                            <textarea
                                className={`${inputCls} resize-none`}
                                rows={2}
                                value={form.description}
                                onChange={(e) => set('description', e.target.value)}
                                placeholder="Tomato, mozzarella and fresh basil."
                            />
                        </Field>

                        <Field label="Tags">
                            <div className="flex flex-wrap gap-2">
                                {TAGS.map((t) => {
                                    const on = form.tags.includes(t.key)
                                    return (
                                        <button
                                            key={t.key}
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => toggle('tags', t.key)}
                                            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${on ? 'border-tomato bg-tomato text-white' : 'border-line text-muted hover:text-ink'
                                                }`}
                                        >
                                            {t.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </Field>

                        <Field label="Prices (₹)" error={errors.prices}>
                            <div className="grid grid-cols-3 gap-3">
                                {['S', 'M', 'L'].map((s) => (
                                    <label key={s} className="block">
                                        <span className="mb-1 block text-xs text-muted">Size {s}</span>
                                        <input className={inputCls} value={form.prices[s]} onChange={(e) => setPrice(s, e.target.value)} inputMode="decimal" />
                                    </label>
                                ))}
                            </div>
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-3">
                            {select('base', 'base', 'Base')}
                            {select('sauce', 'sauce', 'Sauce')}
                            {select('cheese', 'cheese', 'Cheese')}
                        </div>

                        <Field label="Vegetables" hint="One of each is used per pizza when stock is deducted.">
                            <div className="flex flex-wrap gap-2">
                                {options('veggie', form.veggies).map((v) => {
                                    const on = form.veggies.includes(v._id)
                                    return (
                                        <button
                                            key={v._id}
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => toggle('veggies', v._id)}
                                            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${on ? 'border-basil bg-basil/15 font-semibold text-basil' : 'border-line text-muted hover:text-ink'
                                                }`}
                                        >
                                            {v.emoji} {v.name}
                                        </button>
                                    )
                                })}
                            </div>
                        </Field>

                        <Field
                            label="Pizza Image"
                            error={errors.image}
                            hint="Select a JPG, PNG, or WebP image (maximum 5 MB)."
                        >
                            <div className="space-y-3">
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className={`${inputCls} file:mr-3 file:rounded-lg file:border-0 file:bg-gold file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-black`}
                                    onChange={(e) => {
                                        setSelectedImage(e.target.files?.[0] ?? null)
                                        e.target.value = ''
                                        setErrors((prev) => ({ ...prev, image: undefined }))
                                    }}
                                />

                                {(previewUrl || form.image) && (
                                    <div className="overflow-hidden rounded-xl border border-line bg-bg">
                                        <img
                                            src={previewUrl || form.image}
                                            alt="Pizza preview"
                                             className="aspect-[4/3] w-full object-cover"
                                        />
                                    </div>
                                )}
                            </div>
                        </Field>

                        <div className="flex items-center justify-between rounded-xl bg-surface-2 p-3">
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
                    </div>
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
                        disabled={saving || uploading}
                        className="flex items-center gap-2 rounded-full bg-tomato px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                    >
                        {(saving || uploading) && (
                            <Loader2 size={16} className="animate-spin" aria-hidden />
                        )}

                        {uploading
                            ? 'Uploading image...'
                            : saving
                                ? 'Saving...'
                                : isEdit
                                    ? 'Save changes'
                                    : 'Add pizza'}
                    </button>
                </div>
            </motion.form>
        </motion.div>
    )
}