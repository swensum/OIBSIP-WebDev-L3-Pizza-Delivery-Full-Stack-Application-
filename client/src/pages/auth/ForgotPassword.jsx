import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../../components/auth/AuthField.jsx'
import AuthButton from '../../components/auth/AuthButton.jsx'
import { api } from '../../lib/api.js'
import { useAuthForm } from '../../lib/useAuthForm.js'
import { isEmail } from '../../lib/authHelpers.js'
import { apiDetails, apiMessage } from '../../lib/apiError.js'

export default function ForgotPassword() {
  const [sent, setSent] = useState(false)
  const { values, setErrors, loading, setLoading, bind } = useAuthForm({ email: '' })

  const send = async () => {
    await api.post('/auth/forgot-password', { email: values.email.trim() })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!isEmail(values.email)) return setErrors({ email: 'Enter a valid email address' })

    setLoading(true)
    try {
      await send()
      setSent(true)
    } catch (error) {
      const details = apiDetails(error)
      if (error.response?.status === 400 && details) setErrors(details)
      else toast.error(apiMessage(error))
    } finally {
      setLoading(false)
    }
  }

  const sendAgain = async () => {
    try {
      await send()
      toast.success('Link sent again')
    } catch (error) {
      toast.error(apiMessage(error))
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Send size={34} aria-hidden />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold">Reset link sent</h1>
        <p className="mx-auto mt-2 max-w-sm text-muted">
          If an account exists for <span className="font-semibold text-ink">{values.email.trim()}</span>, you will get an
          email with a link to reset your password.
        </p>
        <button
          onClick={sendAgain}
          className="mt-8 rounded-full border border-line px-6 py-2.5 text-sm font-semibold transition-colors hover:border-gold hover:text-gold"
        >
          Send again
        </button>
        <p className="mt-6">
          <Link to="/login" className="text-sm font-semibold text-gold underline-offset-4 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold">Forgot password?</h1>
        <p className="mt-1 text-muted">Enter your email and we will send you a reset link.</p>
      </div>

      <AuthField label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />
      <AuthButton loading={loading}>Send reset link</AuthButton>

      <p className="text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink">
          <ArrowLeft size={14} aria-hidden />
          Back to sign in
        </Link>
      </p>
    </form>
  )
}