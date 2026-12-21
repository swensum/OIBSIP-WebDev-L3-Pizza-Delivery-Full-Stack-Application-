import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, LogOut, Lock, Receipt, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../components/auth/AuthField.jsx'
import AuthButton from '../components/auth/AuthButton.jsx'
import PasswordRules from '../components/auth/PasswordRules.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { passwordOk } from '../lib/authHelpers.js'
import { apiDetails, apiMessage } from '../lib/apiError.js'
import { useAuthForm } from '../lib/useAuthForm.js'
import { useMyOrders } from '../lib/queries.js'

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 md:p-6">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

export default function Profile() {
  const { user, updateUser, applySession, logout } = useAuth()
  const { data: orders } = useMyOrders()

  const nameForm = useAuthForm({ name: user.name })
  const pwForm = useAuthForm({ currentPassword: '', newPassword: '', confirm: '' })
  const [showPwRules, setShowPwRules] = useState(false)

  const joined = new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  const spent = (orders ?? []).reduce((sum, o) => sum + o.total, 0)

  const saveName = async (e) => {
    e.preventDefault()
    const name = nameForm.values.name.trim()
    if (name.length < 2) return nameForm.setErrors({ name: 'Please enter your name' })
    if (name === user.name) return toast('Nothing to change', { icon: 'ℹ️' })

    nameForm.setLoading(true)
    try {
      const { data } = await api.patch('/auth/me', { name })
      updateUser(data.user)
      toast.success('Name updated')
    } catch (err) {
      const details = apiDetails(err)
      if (err.response?.status === 400 && details) nameForm.setErrors(details)
      else toast.error(apiMessage(err))
    } finally {
      nameForm.setLoading(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    const { currentPassword, newPassword, confirm } = pwForm.values
    const err = {}
    if (!currentPassword) err.currentPassword = 'Enter your current password'
    if (!passwordOk(newPassword)) err.newPassword = 'Password does not meet the requirements'
    else if (newPassword === currentPassword) err.newPassword = 'The new password must be different from the current one'
    if (confirm !== newPassword) err.confirm = 'Passwords do not match'
    if (Object.keys(err).length) return pwForm.setErrors(err)

    pwForm.setLoading(true)
    try {
      const { data } = await api.post('/auth/change-password', { currentPassword, newPassword })
      applySession(data) // keep this device signed in with the new session
      pwForm.reset()
      setShowPwRules(false)
      toast.success('Password updated. Other devices were signed out.')
    } catch (error) {
      const details = apiDetails(error)
      if (error.response?.status === 400 && details) pwForm.setErrors(details)
      else toast.error(apiMessage(error))
    } finally {
      pwForm.setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Profile</h1>
        <p className="mt-1 text-muted">Manage your account details and password.</p>
      </div>

      {/* Account summary */}
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-line bg-gradient-to-br from-tomato/15 via-surface to-gold/10 p-5 md:p-6">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-tomato font-display text-4xl font-bold text-white">
          {user.name?.[0]?.toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-2xl font-bold">{user.name}</h2>
          <p className="truncate text-muted">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
            {user.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-basil/15 px-2.5 py-1 font-semibold text-basil">
                <BadgeCheck size={13} aria-hidden />
                Email verified
              </span>
            )}
            <span className="text-muted">Member since {joined}</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Orders placed</p>
          <p className="mt-1 font-display text-3xl font-bold">{orders ? orders.length : '-'}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Total spent</p>
          <p className="mt-1 font-display text-3xl font-bold">{orders ? `₹${spent}` : '-'}</p>
        </div>
      </div>

      <Card title="Your name" subtitle="This is the name shown on your orders.">
        <form onSubmit={saveName} noValidate className="space-y-4">
          <AuthField label="Full name" icon={UserRound} autoComplete="name" {...nameForm.bind('name')} />
          <AuthButton loading={nameForm.loading}>Save name</AuthButton>
        </form>
      </Card>

      <Card title="Change password" subtitle="You will stay signed in here. Other devices will be signed out.">
        <form onSubmit={savePassword} noValidate className="space-y-4">
          <AuthField
            label="Current password"
            icon={Lock}
            type="password"
            autoComplete="current-password"
            {...pwForm.bind('currentPassword')}
          />
          <div onFocus={() => setShowPwRules(true)}>
            <AuthField
              label="New password"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              {...pwForm.bind('newPassword')}
            />
            {showPwRules && <PasswordRules password={pwForm.values.newPassword} />}
          </div>
          <AuthField
            label="Confirm new password"
            icon={Lock}
            type="password"
            autoComplete="new-password"
            {...pwForm.bind('confirm')}
          />
          <AuthButton loading={pwForm.loading}>Update password</AuthButton>
        </form>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <Link to="/app/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-gold underline-offset-4 hover:underline">
          <Receipt size={16} aria-hidden />
          View my orders
        </Link>
        <button
          onClick={async () => {
            await logout()
            toast.success('Signed out')
          }}
          className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-muted transition-colors hover:border-tomato hover:text-tomato"
        >
          <LogOut size={16} aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  )
}