import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../../components/auth/AuthField.jsx'
import AuthButton from '../../components/auth/AuthButton.jsx'
import PasswordRules from '../../components/auth/PasswordRules.jsx'
import { api } from '../../lib/api.js'
import { useAuthForm } from '../../lib/useAuthForm.js'
import { isEmail, passwordOk } from '../../lib/authHelpers.js'
import { apiDetails, apiMessage } from '../../lib/apiError.js'

export default function Register() {
  const navigate = useNavigate()
  const { values, setErrors, loading, setLoading, bind } = useAuthForm({
    name: '',
    email: '',
    password: '',
    confirm: '',
  })

  const onSubmit = async (e) => {
    e.preventDefault()
    const err = {}
    if (values.name.trim().length < 2) err.name = 'Please enter your name'
    if (!isEmail(values.email)) err.email = 'Enter a valid email address'
    if (!passwordOk(values.password)) err.password = 'Password does not meet the requirements'
    if (values.confirm !== values.password) err.confirm = 'Passwords do not match'
    if (Object.keys(err).length) return setErrors(err)

    setLoading(true)
    try {
      const email = values.email.trim()
      const { data } = await api.post('/auth/register', {
        name: values.name.trim(),
        email,
        password: values.password,
      })
      navigate('/verify-email', { state: { email, emailSent: data.emailSent } })
    } catch (error) {
      const status = error.response?.status
      const details = apiDetails(error)
      if (status === 409) setErrors({ email: apiMessage(error) })
      else if (status === 400 && details) setErrors(details)
      else toast.error(apiMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold">Create your account</h1>
        <p className="mt-1 text-muted">We will send a link to verify your email.</p>
      </div>

      <AuthField label="Full name" icon={UserRound} autoComplete="name" placeholder="Your name" {...bind('name')} />
      <AuthField label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />
      <div>
        <AuthField label="Password" icon={Lock} type="password" autoComplete="new-password" placeholder="Create a password" {...bind('password')} />
        <PasswordRules password={values.password} />
      </div>
      <AuthField label="Confirm password" icon={Lock} type="password" autoComplete="new-password" placeholder="Repeat your password" {...bind('confirm')} />

      <AuthButton loading={loading}>Create account</AuthButton>

      <p className="text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-gold underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  )
}