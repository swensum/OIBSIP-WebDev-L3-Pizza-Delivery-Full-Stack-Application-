import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Loader2, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'
import OptionCard from '../components/OptionCard.jsx'
import PizzaPreview from '../components/PizzaPreview.jsx'
import { useCartStore } from '../store/cartStore.js'
import { useIngredients } from '../lib/queries.js'

const STEPS = [
  { key: 'base', list: 'bases', label: 'Base', title: 'Choose your base', hint: 'The foundation of your pizza.' },
  { key: 'sauce', list: 'sauces', label: 'Sauce', title: 'Choose your sauce', hint: 'Pick one sauce.' },
  { key: 'cheese', list: 'cheeses', label: 'Cheese', title: 'Choose your cheese', hint: 'Pick one cheese.' },
  { key: 'veggies', list: 'veggies', label: 'Veggies', title: 'Add vegetables', hint: 'Pick as many as you like (optional).' },
]

const initial = { base: null, sauce: null, cheese: null, veggies: [] }

export default function Builder() {
  const [step, setStep] = useState(0)
  const [pick, setPick] = useState(initial)
  const addCustom = useCartStore((s) => s.addCustom)
  const openCart = useCartStore((s) => s.openCart)
  const { data, isLoading, isError, refetch } = useIngredients()

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading ingredients">
        <Loader2 size={36} className="animate-spin text-gold" aria-hidden />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Could not load ingredients</h1>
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

  const find = (list, id) => list.find((o) => o.id === id)
  const base = find(data.bases, pick.base)
  const sauce = find(data.sauces, pick.sauce)
  const cheese = find(data.cheeses, pick.cheese)
  const chosenVeggies = data.veggies.filter((v) => pick.veggies.includes(v.id))

  const total =
    (base?.price || 0) + (sauce?.price || 0) + (cheese?.price || 0) + chosenVeggies.reduce((n, v) => n + v.price, 0)

  // Steps 0-2 need one choice. The veggies step is optional.
  const isDone = (i) => (i === 3 ? true : Boolean(pick[STEPS[i].key]))
  const canGoTo = (i) => STEPS.slice(0, i).every((_, j) => isDone(j))

  const current = STEPS[step]
  const options = data[current.list]
  const isLast = step === STEPS.length - 1

  const select = (id) => {
    if (current.key === 'veggies') {
      setPick((p) => ({
        ...p,
        veggies: p.veggies.includes(id) ? p.veggies.filter((v) => v !== id) : [...p.veggies, id],
      }))
    } else {
      setPick((p) => ({ ...p, [current.key]: id }))
    }
  }

  const isSelected = (id) => (current.key === 'veggies' ? pick.veggies.includes(id) : pick[current.key] === id)

  const handleAdd = () => {
    const details = [base.name, sauce.name, cheese.name, ...chosenVeggies.map((v) => v.name)].join(' · ')
    addCustom({
      signature: [pick.base, pick.sauce, pick.cheese, ...[...pick.veggies].sort()].join('-'),
      unitPrice: total,
      details,
      config: { base: pick.base, sauce: pick.sauce, cheese: pick.cheese, veggies: pick.veggies },
    })
    toast.success('Custom pizza added to cart')
    setPick(initial)
    setStep(0)
    openCart()
  }

  const summaryRows = [
    { label: 'Base', value: base?.name, price: base?.price },
    { label: 'Sauce', value: sauce?.name, price: sauce?.price },
    { label: 'Cheese', value: cheese?.name, price: cheese?.price },
  ]

  const stageText = !pick.base
    ? 'Your board is ready. Start with a base.'
    : !pick.sauce
      ? 'Dough is rolled out. Now the sauce.'
      : !pick.cheese
        ? 'Sauce is spread. Time for cheese.'
        : pick.veggies.length === 0
          ? 'Cheese is melted. Add some veggies, or go plain.'
          : 'Looking delicious. Ready for the oven.'

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl font-bold">Build your own pizza</h1>
      <p className="mt-1 text-muted">Four quick steps, your rules.</p>

      {/* Stepper */}
      <ol className="mt-6 flex items-center" aria-label="Progress">
        {STEPS.map((s, i) => {
          const done = i < step && isDone(i)
          const active = i === step
          return (
            <li key={s.key} className="flex flex-1 items-center last:flex-none">
              <button
                onClick={() => canGoTo(i) && setStep(i)}
                disabled={!canGoTo(i)}
                aria-current={active ? 'step' : undefined}
                className="flex items-center gap-2 disabled:cursor-not-allowed"
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                    active
                      ? 'border-tomato bg-tomato text-white'
                      : done
                        ? 'border-basil bg-basil text-white'
                        : 'border-line bg-surface text-muted'
                  }`}
                >
                  {done ? <Check size={16} strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span className={`hidden text-sm font-semibold sm:block ${active ? 'text-ink' : 'text-muted'}`}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <span className="mx-3 h-0.5 flex-1 overflow-hidden rounded bg-line">
                  <motion.span
                    className="block h-full bg-basil"
                    initial={false}
                    animate={{ width: i < step ? '100%' : '0%' }}
                    transition={{ duration: 0.3 }}
                  />
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Live pizza */}
        <div className="lg:col-start-2 lg:row-start-1">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <PizzaPreview baseId={pick.base} sauceId={pick.sauce} cheeseId={pick.cheese} veggieIds={pick.veggies} />
            <p className="mt-3 text-center text-sm font-medium text-muted" aria-live="polite">
              {stageText}
            </p>
          </div>
        </div>

        {/* Options */}
        <section className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="font-display text-2xl font-bold">{current.title}</h2>
              <p className="mb-5 text-sm text-muted">{current.hint}</p>

              <div
                role={current.key === 'veggies' ? 'group' : 'radiogroup'}
                aria-label={current.title}
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
              >
                {options.map((o) => (
                  <OptionCard
                    key={o.id}
                    option={o}
                    selected={isSelected(o.id)}
                    disabled={!o.inStock}
                    onClick={() => select(o.id)}
                    multi={current.key === 'veggies'}
                    showFullPrice={current.key === 'base'}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 0}
              className="flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-muted transition-colors hover:text-ink disabled:invisible"
            >
              <ArrowLeft size={16} aria-hidden />
              Back
            </button>

            {!isLast && (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={!isDone(step)}
                className="flex items-center gap-2 rounded-full bg-tomato px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                Next
                <ArrowRight size={16} aria-hidden />
              </button>
            )}
          </div>
        </section>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-line bg-surface p-5 lg:col-start-2 lg:row-start-2">
          <h2 className="font-display text-xl font-bold">Your pizza</h2>

          <ul className="mt-4 space-y-3 text-sm">
            {summaryRows.map((r) => (
              <li key={r.label} className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">{r.label}</p>
                  <p className={r.value ? 'font-semibold' : 'text-muted'}>{r.value || 'Not chosen yet'}</p>
                </div>
                {r.price != null && <span className="text-muted">₹{r.price}</span>}
              </li>
            ))}

            <li>
              <p className="text-xs uppercase tracking-wide text-muted">Veggies</p>
              {chosenVeggies.length === 0 ? (
                <p className="text-muted">None</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {chosenVeggies.map((v) => (
                    <li key={v.id} className="flex justify-between">
                      <span className="font-semibold">
                        {v.emoji} {v.name}
                      </span>
                      <span className="text-muted">₹{v.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </ul>

          <div className="my-4 border-t border-dashed border-line" />
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
          <p className="mt-1 text-xs text-muted">Tax and delivery are added at checkout.</p>

          {isLast && (
            <button
              onClick={handleAdd}
              disabled={!(base && sauce && cheese)}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-tomato font-semibold text-white shadow-lg shadow-tomato/25 transition-transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingCart size={18} aria-hidden />
              Add to cart
            </button>
          )}
        </aside>
      </div>
    </div>
  )
}