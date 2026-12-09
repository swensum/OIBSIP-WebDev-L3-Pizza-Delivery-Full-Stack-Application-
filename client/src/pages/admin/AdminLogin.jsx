import { Link } from 'react-router-dom'
import { Lock, Mail, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../../components/auth/AuthField.jsx'
import AuthButton from '../../components/auth/AuthButton.jsx'
import { useAuthForm } from '../../lib/useAuthForm.js'
import { isEmail, sleep } from '../../lib/authHelpers.js'

export default function AdminLogin() {
  const { values, setErrors, loading, setLoading, bind } = useAuthForm({ email: '', password: '' })

  const onSubmit = async (e) => {
    e.preventDefault()
    const err = {}
    if (!isEmail(values.email)) err.email = 'Enter a valid email address'
    if (!values.password) err.password = 'Enter your password'
    if (Object.keys(err).length) return setErrors(err)

    setLoading(true)
    try {
      // TODO (backend phase): await api.post('/auth/admin/login', values), then go to /admin
      await sleep(900)
      toast('Admin dashboard is built in a later phase', { icon: '🛠️' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-gold">
          <ShieldCheck size={14} aria-hidden />
          Admin access
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-muted">Manage orders and inventory. Authorised staff only.</p>
      </div>

      <AuthField label="Admin email" icon={Mail} type="email" autoComplete="username" placeholder="admin@forno.com" {...bind('email')} />
      <AuthField label="Password" icon={Lock} type="password" autoComplete="current-password" placeholder="Your password" {...bind('password')} />

      <AuthButton loading={loading}>Sign in to dashboard</AuthButton>

      <p className="text-center">
        <Link to="/login" className="text-sm font-medium text-muted transition-colors hover:text-ink">
          Looking for the customer sign in?
        </Link>
      </p>
    </form>
  )
}