import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChefHat, CreditCard, Radio } from 'lucide-react'

const steps = [
  { icon: ChefHat, title: 'Build it your way', text: 'Pick a base, sauce, cheese and vegetables in four easy steps.' },
  { icon: CreditCard, title: 'Pay securely', text: 'Checkout in seconds with Razorpay. Your order is confirmed instantly.' },
  { icon: Radio, title: 'Watch it live', text: 'Follow your pizza from the kitchen to delivery in real time.' },
]

export default function Landing() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">Stone-baked · Made to order</p>
          <h1 className="font-display text-5xl font-bold leading-tight md:text-6xl">
            Your pizza, <span className="text-tomato">your rules.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            Design a pizza from scratch or pick a house favourite, then track it live from the oven to your door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/build"
              className="rounded-full bg-tomato px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
            >
              Build your own
            </Link>
            <Link
              to="/menu"
              className="rounded-full border border-line px-6 py-3 font-semibold transition-colors hover:border-gold hover:text-gold"
            >
              Browse the menu
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative mx-auto aspect-square w-full max-w-md"
          aria-hidden
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gold/40 to-tomato/30 blur-3xl" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 60, ease: 'linear' }}
            className="relative flex h-full w-full items-center justify-center rounded-full border-8 border-gold/70 bg-surface-2 shadow-2xl"
          >
            <div className="flex h-[88%] w-[88%] items-center justify-center rounded-full bg-tomato/80 text-8xl">🍕</div>
          </motion.div>
        </motion.div>
      </section>

      <section className="border-t border-line bg-surface/50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-10 text-center font-display text-3xl font-bold">How it works</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-line bg-surface p-6"
              >
                <Icon className="mb-4 text-tomato" size={28} aria-hidden />
                <h3 className="mb-2 font-display text-xl font-bold">{title}</h3>
                <p className="text-muted">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
