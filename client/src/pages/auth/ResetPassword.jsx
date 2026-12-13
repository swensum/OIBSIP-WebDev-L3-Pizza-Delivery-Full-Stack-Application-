import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CircleX, Loader2, Lock } from 'lucide-react'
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
  const [status, setStatus] = useState('checking') // checking | valid | invalid
  const { values, setErrors, loading, setLoading, bind } = useAuthForm({ password: '', confirm: '' })

  // Check the link as soon as the page opens
  useEffect(() => {
    let active = true
    api
      .get(`/auth/reset-password/${token}`)
      .then(() => active && setStatus('valid'))
      // Only a clear "invalid" answer blocks the form; if the server is unreachable,
      // let the person try and see the error on submit.
      .catch((err) => active && setStatus(err.response?.status === 400 ? 'invalid' : 'valid'))
    return () => {
      active = false
    }
  }, [token])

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
      else if (error.response?.status === 400) setStatus('invalid') // link was used or expired meanwhile
      else toast.error(apiMessage(error))
    } finally {
      setLoading(false)
    }
  }

  if (status === 'checking') {
    return (
      <div className="text-center" role="status">
        <Loader2 size={40} className="mx-auto animate-spin text-gold" aria-hidden />
        <h1 className="mt-6 font-display text-3xl font-bold">Checking your link...</h1>
      </div>
    )
  }

  if (status === 'invalid') {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-tomato/15 text-tomato">
          <CircleX size={38} aria-hidden />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold">Link expired</h1>
        <p className="mx-auto mt-2 max-w-sm text-muted">
          This reset link has already been used or has expired. Reset links work once and last for one hour.
        </p>
        <Link
          to="/forgot-password"
          className="mt-8 inline-block rounded-full bg-tomato px-8 py-3 font-semibold text-white transition-transform hover:scale-105"
        >
          Request a new link
        </Link>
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
        <h1 className="font-display text-3xl font-bold">Set a new password</h1>
        <p className="mt-1 text-muted">Choose a strong password you have not used before.</p>
      </div>

      <div>
        <AuthField label="New password" icon={Lock} type="password" autoComplete="new-password" placeholder="New password" {...bind('password')} />
        <PasswordRules password={values.password} />
      </div>
      <AuthField label="Confirm password" icon={Lock} type="password" autoComplete="new-password" placeholder="Repeat new password" {...bind('confirm')} />

      <AuthButton loading={loading}>Update password</AuthButton>
    </form>
  )
}