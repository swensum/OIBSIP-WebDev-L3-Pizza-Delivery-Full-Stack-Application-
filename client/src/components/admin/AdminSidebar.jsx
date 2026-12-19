import { Link, NavLink } from 'react-router-dom'
import { Boxes, ClipboardList, Flame, Pizza, ShieldCheck } from 'lucide-react'
import { useAdminOrders } from '../../lib/adminQueries.js'
const items = [
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/menu', label: 'Menu', icon: Pizza },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
]
export default function AdminSidebar() {
  const { data: orders } = useAdminOrders()
  const newCount = orders?.filter((o) => o.status === 'received').length ?? 0
  return (
    <>
      {/* Desktop: fixed left sidebar */}
      <aside className="hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface p-5 md:sticky md:top-0 md:flex">
        <Link to="/admin" className="flex items-center gap-2 font-display text-2xl font-bold">
          <Flame className="text-tomato" size={26} aria-hidden />
          Forno
        </Link>
        <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-gold">
          <ShieldCheck size={14} aria-hidden />
          Admin
        </span>

        <nav className="mt-8 flex flex-col gap-2" aria-label="Admin">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive ? 'bg-tomato/15 text-tomato' : 'text-muted hover:bg-surface-2 hover:text-ink'
                }`
              }
            >
              <Icon size={18} aria-hidden />
              {label}
              {to === '/admin/orders' && newCount > 0 && (
                <span className="ml-auto rounded-full bg-tomato px-2 py-0.5 text-xs font-bold text-white">{newCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <p className="mt-auto text-xs text-muted">Manage stock and keep every order moving.</p>
      </aside>

      {/* Mobile: bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface md:hidden" aria-label="Admin">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2 text-[11px] ${isActive ? 'text-tomato' : 'text-muted'}`
            }
          >
                        <span className="relative">
              <Icon size={20} aria-hidden />
              {to === '/admin/orders' && newCount > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-tomato px-1 text-[10px] font-bold text-white">
                  {newCount}
                </span>
              )}
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}