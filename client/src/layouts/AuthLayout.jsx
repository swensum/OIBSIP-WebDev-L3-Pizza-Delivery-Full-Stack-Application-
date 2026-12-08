import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flame, Moon, Sun } from 'lucide-react'
import PizzaPreview from '../components/PizzaPreview.jsx'
import { applyTheme, getTheme } from '../lib/theme.js'

export default function AuthLayout() {
  const location = useLocation()
  const [theme, setTheme] = useState(getTheme())

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel (desktop only) */}
      <aside className="hidden flex-col justify-between border-r border-line bg-gradient-to-br from-tomato/25 via-surface to-gold/15 p-12 lg:flex">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold">
          <Flame className="text-tomato" size={26} aria-hidden />
          Forno
        </Link>

        <div>
          <PizzaPreview
            baseId="classic"
            sauceId="tomato-basil"
            cheeseId="mozzarella"
            veggieIds={['mushroom', 'olives', 'tomato', 'capsicum']}
          />
          <h2 className="mt-8 text-center font-display text-4xl font-bold leading-tight">
            Your pizza, <span className="text-tomato">your rules.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-center text-muted">
            Build it from scratch, pay securely and watch it travel from the oven to your door.
          </p>
        </div>

        <p className="text-xs text-muted">© {new Date().getFullYear()} Forno</p>
      </aside>

      {/* Form side */}
      <main className="relative flex items-center justify-center px-4 py-10">
        <button
          onClick={toggleTheme}
          aria-label="Toggle light or dark theme"
          className="absolute right-4 top-4 rounded-full border border-line p-2 text-muted transition-colors hover:text-ink"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2 font-display text-2xl font-bold lg:hidden">
            <Flame className="text-tomato" size={24} aria-hidden />
            Forno
          </Link>

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Outlet />
          </motion.div>
        </div>
      </main>
    </div>
  )
}