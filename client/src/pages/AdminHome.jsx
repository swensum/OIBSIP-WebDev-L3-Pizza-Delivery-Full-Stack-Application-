import { ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AdminHome() {
  const { user, logout } = useAuth()
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <ShieldCheck className="text-gold" size={40} aria-hidden />
      <h1 className="mt-4 font-display text-4xl font-bold">Admin dashboard</h1>
      <p className="mt-3 text-muted">
        Signed in as <span className="font-semibold text-ink">{user.email}</span>. Inventory and order management
        screens are built in the next phase.
      </p>
      <button
        onClick={logout}
        className="mt-6 rounded-full border border-line px-6 py-2.5 text-sm font-semibold transition-colors hover:border-gold hover:text-gold"
      >
        Sign out
      </button>
    </div>
  )
}