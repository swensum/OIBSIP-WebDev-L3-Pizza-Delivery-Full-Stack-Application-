
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bell, Moon, Search, ShoppingBag, Sun } from 'lucide-react'
import { useCartStore } from '../store/cartStore.js'
import { useAuth } from '../context/AuthContext.jsx'
import { applyTheme, getTheme } from '../lib/theme.js'

export default function Topbar() {
  const [params, setParams] = useSearchParams()
  const [theme, setTheme] = useState(getTheme())

  const count = useCartStore((s) =>
    s.items.reduce((n, i) => n + i.qty, 0),
  )

  const openCart = useCartStore((s) => s.openCart)
  const { user } = useAuth()

  const initial = user?.name?.[0]?.toUpperCase() || 'G'

  const onSearch = (e) => {
    const next = new URLSearchParams(params)

    if (e.target.value) next.set('q', e.target.value)
    else next.delete('q')

    setParams(next, { replace: true })
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  const iconBtn =
    'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-gold hover:text-gold md:h-11 md:w-11'

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-bg/80 px-3 py-3 backdrop-blur-md sm:gap-3 sm:px-4 md:px-6">

      <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-3 transition-shadow focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/25 sm:h-11 sm:gap-3 sm:px-4">
        <Search size={18} className="shrink-0 text-muted" aria-hidden />

        <input
          type="search"
          value={params.get('q') || ''}
          onChange={onSearch}
          placeholder="Search your favourite pizza..."
          aria-label="Search pizzas"
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted"
        />
      </label>

      <button
        onClick={openCart}
        className={iconBtn}
        aria-label={`Cart, ${count} items`}
        title="Cart"
      >
        <ShoppingBag size={18} />

        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-tomato px-1 text-[11px] font-bold text-white">
            {count}
          </span>
        )}
      </button>

      <button
        className={iconBtn}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell size={18} />
      </button>

      <button
        onClick={toggleTheme}
        className={iconBtn}
        aria-label="Toggle light or dark theme"
        title="Toggle theme"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Profile avatar only */}
      <Link
        to="/app/profile"
        aria-label="Open your profile"
        title="My profile"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-gold/50 bg-tomato font-display text-lg font-bold text-white shadow-sm transition-transform hover:scale-105 hover:border-gold md:h-11 md:w-11"
      >
        {initial}
      </Link>
    </header>
  )
}
