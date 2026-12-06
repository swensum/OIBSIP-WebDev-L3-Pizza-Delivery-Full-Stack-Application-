import { Link, NavLink } from 'react-router-dom'
import { ClipboardList, Flame, LayoutDashboard, Pizza, UserRound } from 'lucide-react'

const items = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/build', label: 'Build your own', icon: Pizza },
  { to: '/app/orders', label: 'My orders', icon: ClipboardList },
  { to: '/app/profile', label: 'Profile', icon: UserRound },
]

export default function Sidebar() {
  return (
    <>
      {/* Desktop: fixed left sidebar */}
      <aside className="hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface p-5 md:sticky md:top-0 md:flex">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold">
          <Flame className="text-tomato" size={26} aria-hidden />
          Forno
        </Link>

        <nav className="mt-10 flex flex-col gap-2" aria-label="Main">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive ? 'bg-tomato/15 text-tomato' : 'text-muted hover:bg-surface-2 hover:text-ink'
                }`
              }
            >
              <Icon size={18} aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <p className="mt-auto text-xs text-muted">Fresh from the oven, tracked to your door.</p>
      </aside>

      {/* Mobile: bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface md:hidden"
        aria-label="Main"
      >
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2 text-[11px] ${
                isActive ? 'text-tomato' : 'text-muted'
              }`
            }
          >
            <Icon size={20} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}