import { Link, useNavigate, useParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../../components/auth/AuthField.jsx'
import AuthButton from '../../components/auth/AuthButton.jsx'
import PasswordRules from '../../components/auth/PasswordRules.jsx'
import { api } from '../../lib/api.js'
import { useAuthForm } from '../../lib/useAuthForm.js'
import { passwordOk } from '../../lib/authHelpers.js'
import { apiDetails, apiMessage } from '../../lib/apiError.js'

export default function ResetPassword() {
  const { token } = useParams() // from the link in the reset email
  const navigate = useNavigate()
  const { values, setErrors, loading, setLoading, bind } = useAuthForm({ password: '', confirm: '' })

  const onSubmit = async (e) => {
    e.preventDefault()
    const err = {}
    if (!passwordOk(values.password)) err.password = 'Password does not meet the requirements'
    if (values.confirm !== values.password) err.confirm = 'Passwords do not match'
    if (Object.keys(err).length) return setErrors(err)

    setLoading(true)
    try {
      await api.post(`/auth/reset-password/${token}`, { password: values.password })
      toast.success('Password updated. Please sign in.')
      navigate('/login')
    } catch (error) {
      const details = apiDetails(error)
      if (error.response?.status === 400 && details) setErrors(details)
      else toast.error(apiMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h1 className="font-display text-3xl font-bold">Set a new password</h1>
        <p className="mt-1 text-muted">Choose a strong password you have not used before.</p>
      </div>

      <div>
        <AuthField label="New password" icon={Lock} type="password" autoComplete="new-password" placeholder="New password" {...bind('password')} />
        <PasswordRules password={values.password} />
      </div>
      <AuthField label="Confirm password" icon={Lock} type="password" autoComplete="new-password" placeholder="Repeat new password" {...bind('confirm')} />

      <AuthButton loading={loading}>Update password</AuthButton>

      <p className="text-center text-sm text-muted">
        Link expired?{' '}
        <Link to="/forgot-password" className="font-semibold text-gold underline-offset-4 hover:underline">
          Request a new one
        </Link>
      </p>
    </form>
  )
}