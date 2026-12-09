import { useNavigate, useParams } from 'react-router-dom'
import { Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthField from '../../components/auth/AuthField.jsx'
import AuthButton from '../../components/auth/AuthButton.jsx'
import PasswordRules from '../../components/auth/PasswordRules.jsx'
import { useAuthForm } from '../../lib/useAuthForm.js'
import { passwordOk, sleep } from '../../lib/authHelpers.js'

export default function ResetPassword() {
  const { token } = useParams() // comes from the link in the reset email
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
      // TODO (backend phase): await api.post(`/auth/reset-password/${token}`, { password })
      await sleep(900)
      toast.success('Password updated. Please sign in.')
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" data-token={token}>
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