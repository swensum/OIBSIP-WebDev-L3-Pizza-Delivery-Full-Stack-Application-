import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../../components/auth/AuthField.jsx'
import AuthButton from '../../components/auth/AuthButton.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAuthForm } from '../../lib/useAuthForm.js'
import { isEmail } from '../../lib/authHelpers.js'
import { apiDetails, apiMessage } from '../../lib/apiError.js'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { values, setErrors, loading, setLoading, bind } = useAuthForm({ email: '', password: '' })

  const onSubmit = async (e) => {
    e.preventDefault()
    const err = {}
    if (!isEmail(values.email)) err.email = 'Enter a valid email address'
    if (!values.password) err.password = 'Enter your password'
    if (Object.keys(err).length) return setErrors(err)

    setLoading(true)
    try {
      const user = await login({ email: values.email.trim(), password: values.password })
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`)
      // GuestOnly redirects to the dashboard (or the page you came from) automatically.
    } catch (error) {
      const details = apiDetails(error)
      const status = error.response?.status
      if (status === 403 && details?.code === 'EMAIL_NOT_VERIFIED') {
        toast('Please verify your email first', { icon: '📧' })
        navigate('/verify-email', { state: { email: values.email.trim() } })
      } else if (status === 400 && details) {
        setErrors(details)
      } else if (status === 401) {
        setErrors({ password: apiMessage(error) })
      } else {
        toast.error(apiMessage(error))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold">Welcome back</h1>
        <p className="mt-1 text-muted">Sign in to order and track your pizza.</p>
      </div>

      <AuthField label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />
      <div>
        <AuthField label="Password" icon={Lock} type="password" autoComplete="current-password" placeholder="Your password" {...bind('password')} />
        <div className="mt-2 text-right">
          <Link to="/forgot-password" className="text-sm font-medium text-gold underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
      </div>

      <AuthButton loading={loading}>Sign in</AuthButton>

      <p className="text-center text-sm text-muted">
        New to Forno?{' '}
        <Link to="/register" className="font-semibold text-gold underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  )
}