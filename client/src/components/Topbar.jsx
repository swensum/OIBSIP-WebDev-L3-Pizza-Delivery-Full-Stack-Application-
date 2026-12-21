import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bell, LogOut, Moon, Search, ShoppingBag, Sun } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCartStore } from '../store/cartStore.js'
import { useAuth } from '../context/AuthContext.jsx'
import { applyTheme, getTheme } from '../lib/theme.js'

export default function Topbar() {
  const [params, setParams] = useSearchParams()
  const [theme, setTheme] = useState(getTheme())
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.qty, 0))
  const openCart = useCartStore((s) => s.openCart)
  const { user, logout } = useAuth()
  const initial = user?.name?.[0]?.toUpperCase() || 'G'

  // The search text lives in the URL (?q=...) so the dashboard page can read it.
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

  const handleLogout = async () => {
    await logout()
    toast.success('Signed out')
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

      {/* Avatar and name: opens the Profile page */}
      <Link to="/app/profile" className="hidden items-center gap-3 pl-2 sm:flex" title="Your profile">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-tomato font-semibold text-white">
          {initial}
        </div>
        <div className="max-w-[10rem] leading-tight">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-muted">{user?.email}</p>
        </div>
      </Link>

      <button onClick={handleLogout} className={iconBtn} aria-label="Sign out" title="Sign out">
        <LogOut size={18} />
      </button>
    </header>
  )
}