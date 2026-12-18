import { useState } from 'react'
import { LogOut, Moon, Sun } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext.jsx'
import { applyTheme, getTheme } from '../../lib/theme.js'

export default function AdminTopbar() {
  const { user, logout } = useAuth()
  const [theme, setTheme] = useState(getTheme())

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
    'flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink'

  return (
    <header className="sticky top-0 z-30 flex items-center justify-end gap-3 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur-md md:px-6">
      <span className="mr-auto font-display text-xl font-bold md:hidden">Forno Admin</span>

      <div className="hidden max-w-[14rem] text-right leading-tight sm:block">
        <p className="truncate text-sm font-semibold">{user?.name}</p>
        <p className="truncate text-xs text-muted">{user?.email}</p>
      </div>

      <button onClick={toggleTheme} className={iconBtn} aria-label="Toggle light or dark theme">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <button onClick={handleLogout} className={iconBtn} aria-label="Sign out" title="Sign out">
        <LogOut size={18} />
      </button>
    </header>
  )
}