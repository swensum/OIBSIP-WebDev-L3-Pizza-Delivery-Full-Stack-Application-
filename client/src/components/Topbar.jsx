import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bell, Moon, Search, ShoppingBag, Sun } from 'lucide-react'
import { useCartStore } from '../store/cartStore.js'
import { applyTheme, getTheme } from '../lib/theme.js'

export default function Topbar() {
  const [params, setParams] = useSearchParams()
  const [theme, setTheme] = useState(getTheme())
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.qty, 0))

  // The search text lives in the URL (?q=...) so the dashboard page can read it.
  const onSearch = (e) => {
    const next = new URLSearchParams(params)
    if (e.target.value) next.set('q', e.target.value)
    else next.delete('q')
    setParams(next, { replace: true })
  }
const openCart = useCartStore((s) => s.openCart)
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  const iconBtn =
    'relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink'

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur-md md:px-6">
      <label className="flex h-11 flex-1 items-center gap-3 rounded-full border border-line bg-surface px-4 transition-shadow focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/25">
        <Search size={18} className="text-muted" aria-hidden />
        <input
          type="search"
          value={params.get('q') || ''}
          onChange={onSearch}
          placeholder="Search your favourite pizza..."
          aria-label="Search pizzas"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
        />
      </label>

      <button onClick={openCart} className={iconBtn} aria-label={`Cart, ${count} items`} title="Cart">
        <ShoppingBag size={18} />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-tomato px-1 text-[11px] font-bold text-white">
            {count}
          </span>
        )}
      </button>

      <button className={iconBtn} aria-label="Notifications" title="Notifications">
        <Bell size={18} />
      </button>

      <button onClick={toggleTheme} className={iconBtn} aria-label="Toggle light or dark theme">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Placeholder until login exists (Phase 2) */}
      <div className="hidden items-center gap-3 pl-2 sm:flex">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-tomato font-semibold text-white">
          G
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Guest</p>
          <p className="text-xs text-muted">Not signed in</p>
        </div>
      </div>
    </header>
  )
}