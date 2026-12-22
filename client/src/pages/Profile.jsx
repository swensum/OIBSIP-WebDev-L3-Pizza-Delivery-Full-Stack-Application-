
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  LogOut,
  Lock,
  Receipt,
  UserRound,
  ShoppingBag,
  Wallet,
  CalendarDays,
  Pencil,
} from 'lucide-react'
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

export default function Profile() {
  const { user, updateUser, applySession, logout } = useAuth()
  const { data: orders } = useMyOrders()

  const [nameOpen, setNameOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [showPwRules, setShowPwRules] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
const nameCardRef = useRef(null)
const openName = () => {
  setNameOpen(true)
  setTimeout(() => nameCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
}
  const nameForm = useAuthForm({ name: user.name })
  const pwForm = useAuthForm({
    currentPassword: '',
    newPassword: '',
    confirm: '',
  })

  const initial = user?.name?.[0]?.toUpperCase() || 'G'

  const joined = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      })
    : 'Member'

  const spent = (orders ?? []).reduce((sum, o) => sum + o.total, 0)

  const saveName = async (e) => {
    e.preventDefault()

    const name = nameForm.values.name.trim()

    if (name.length < 2) {
      return nameForm.setErrors({ name: 'Please enter your name' })
    }

    if (name === user.name) {
      return toast('Nothing to change', { icon: 'ℹ️' })
    }

    nameForm.setLoading(true)

    try {
      const { data } = await api.patch('/auth/me', { name })
      updateUser(data.user)
      setNameOpen(false)
      toast.success('Name updated successfully')
    } catch (err) {
      const details = apiDetails(err)
      if (err.response?.status === 400 && details) {
        nameForm.setErrors(details)
      } else {
        toast.error(apiMessage(err))
      }
    } finally {
      nameForm.setLoading(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()

    const { currentPassword, newPassword, confirm } = pwForm.values
    const err = {}

    if (!currentPassword) err.currentPassword = 'Enter your current password'

    if (!passwordOk(newPassword)) {
      err.newPassword = 'Password does not meet the requirements'
    } else if (newPassword === currentPassword) {
      err.newPassword = 'Choose a different password'
    }

    if (confirm !== newPassword) {
      err.confirm = 'Passwords do not match'
    }

    if (Object.keys(err).length) {
      return pwForm.setErrors(err)
    }

    pwForm.setLoading(true)

    try {
      const { data } = await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      })

      applySession(data)
      pwForm.reset()
      setPasswordOpen(false)
      setShowPwRules(false)

      toast.success('Password updated successfully')
    } catch (error) {
      const details = apiDetails(error)

      if (error.response?.status === 400 && details) {
        pwForm.setErrors(details)
      } else {
        toast.error(apiMessage(error))
      }
    } finally {
      pwForm.setLoading(false)
    }
  }

  const handleLogout = async () => {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      await logout()
      toast.success('Signed out successfully')
    } catch (error) {
      toast.error(apiMessage(error))
      setLoggingOut(false)
    }
  }

  const settingsCard =
    'overflow-hidden rounded-2xl border border-line bg-surface'

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-8">

      {/* Page heading */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
          My account
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          My Profile
        </h1>
        <p className="mt-2 text-sm text-muted">
          Manage your personal information and account preferences.
        </p>
      </div>

      {/* Profile header */}
      <section className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-tomato/15 via-surface to-gold/15 p-6 md:p-8">
        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-surface bg-tomato font-display text-4xl font-bold text-white shadow-xl">
            {initial}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">
              Welcome back
            </p>

            <h2 className="mt-1 truncate font-display text-3xl font-bold">
              {user.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {user.isVerified && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-basil/20 bg-basil/10 px-3 py-1.5 text-xs font-semibold text-basil">
                  <BadgeCheck size={15} />
                  Verified account
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <CalendarDays size={14} />
                Joined {joined}
              </span>
            </div>
          </div>

          <button
            type="button"
           onClick={openName}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold transition-colors hover:border-gold hover:text-gold"
          >
            <Pencil size={15} />
            Edit profile
          </button>
        </div>
      </section>

      {/* Account statistics */}
      <section>
        <h2 className="mb-4 font-display text-xl font-bold">
          Account overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-tomato/10 text-tomato">
              <ShoppingBag size={22} />
            </div>

            <div>
              <p className="text-sm text-muted">Total orders</p>
              <p className="mt-1 font-display text-2xl font-bold">
                {orders ? orders.length : '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold">
              <Wallet size={22} />
            </div>

            <div>
              <p className="text-sm text-muted">Total spent</p>
              <p className="mt-1 font-display text-2xl font-bold">
                {orders ? `₹${spent.toLocaleString('en-IN')}` : '—'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Account settings */}
      <section>
        <h2 className="mb-4 font-display text-xl font-bold">
          Account settings
        </h2>

        <div className="space-y-3">

          {/* Edit name */}
          <div ref={nameCardRef} className={settingsCard}>
            <button
              type="button"
              onClick={() => setNameOpen((v) => !v)}
              aria-expanded={nameOpen}
              className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-surface-2"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10 text-gold">
                  <UserRound size={21} />
                </div>

                <div>
                  <p className="font-semibold">Personal information</p>
                  <p className="mt-1 text-xs text-muted">
                    Update the name shown on your orders.
                  </p>
                </div>
              </div>

              {nameOpen ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
            </button>

            {nameOpen && (
              <form
                onSubmit={saveName}
                noValidate
                className="space-y-4 border-t border-line p-5"
              >
                <AuthField
                  label="Full name"
                  icon={UserRound}
                  autoComplete="name"
                  {...nameForm.bind('name')}
                />

                <AuthButton loading={nameForm.loading}>
                  Save changes
                </AuthButton>
              </form>
            )}
          </div>

          {/* Change password */}
          <div className={settingsCard}>
            <button
              type="button"
              onClick={() => setPasswordOpen((v) => !v)}
              aria-expanded={passwordOpen}
              className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-surface-2"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-basil/10 text-basil">
                  <Lock size={21} />
                </div>

                <div>
                  <p className="font-semibold">Password & security</p>
                  <p className="mt-1 text-xs text-muted">
                    Change your account password.
                  </p>
                </div>
              </div>

              {passwordOpen ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
            </button>

            {passwordOpen && (
              <form
                onSubmit={savePassword}
                noValidate
                className="space-y-4 border-t border-line p-5"
              >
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

                  {showPwRules && (
                    <PasswordRules password={pwForm.values.newPassword} />
                  )}
                </div>

                <AuthField
                  label="Confirm new password"
                  icon={Lock}
                  type="password"
                  autoComplete="new-password"
                  {...pwForm.bind('confirm')}
                />

                <AuthButton loading={pwForm.loading}>
                  Update password
                </AuthButton>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Order history */}
      <Link
        to="/app/orders"
        className="group flex items-center justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-gold"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-tomato/10 text-tomato">
            <Receipt size={21} />
          </div>

          <div>
            <p className="font-semibold">My orders</p>
            <p className="mt-1 text-xs text-muted">
              View your order history and track deliveries.
            </p>
          </div>
        </div>

        <span className="text-sm font-semibold text-gold transition-transform group-hover:translate-x-1">
          View →
        </span>
      </Link>

      {/* Sign out */}
      <section className="rounded-2xl border border-tomato/20 bg-tomato/5 p-5 md:flex md:items-center md:justify-between md:gap-5">
        <div>
          <h2 className="font-semibold">Sign out of your account</h2>
          <p className="mt-1 text-sm text-muted">
            You can sign in again whenever you want.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-tomato px-6 py-3 text-sm font-bold text-white shadow-lg shadow-tomato/20 transition-all hover:scale-[1.02] hover:bg-tomato/90 disabled:cursor-not-allowed disabled:opacity-60 md:mt-0 md:w-auto"
        >
          <LogOut size={17} />
          {loggingOut ? 'Signing out...' : 'Sign out'}
        </button>
      </section>
    </div>
  )
}
