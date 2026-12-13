import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Flame, Moon, Sun } from 'lucide-react'
import { applyTheme, getTheme } from '../lib/theme.js'
import { useAuth } from '../context/AuthContext.jsx'
const links = [
  { to: '/menu', label: 'Menu' },
  { to: '/build', label: 'Build your own' },
  { to: '/orders', label: 'My orders' },
]

export default function Navbar() {
  const [theme, setTheme] = useState(getTheme())

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }
const { user } = useAuth()
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold">
          <Flame className="text-tomato" size={24} aria-hidden />
          Forno
        </Link>

        <ul className="hidden items-center gap-6 text-sm md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `transition-colors hover:text-gold ${isActive ? 'text-gold' : 'text-muted'}`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle light or dark theme"
            className="rounded-full border border-line p-2 text-muted transition-colors hover:text-ink"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link
  to={user ? (user.role === 'admin' ? '/admin' : '/app') : '/login'}
  className="rounded-full bg-tomato px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
>
  {user ? 'Open app' : 'Sign in'}
</Link>
        </div>
      </nav>
    </header>
  )
}
