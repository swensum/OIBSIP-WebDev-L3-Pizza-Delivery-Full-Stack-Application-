import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MailCheck, TriangleAlert } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../../lib/api.js'
import { apiMessage } from '../../lib/apiError.js'

export default function VerifyEmail() {
  const { email, emailSent } = useLocation().state || {}
  // If the first email failed to send, allow "Resend" right away.
  const [seconds, setSeconds] = useState(emailSent === false ? 0 : 30)

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  const resend = async () => {
    try {
      await api.post('/auth/resend-verification', { email })
      toast.success('Verification email sent again')
      setSeconds(30)
    } catch (err) {
      toast.error(apiMessage(err))
    }
  }

  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12 }}
        className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
          emailSent === false ? 'bg-gold/15 text-gold' : 'bg-basil/15 text-basil'
        }`}
      >
        {emailSent === false ? <TriangleAlert size={38} aria-hidden /> : <MailCheck size={38} aria-hidden />}
      </motion.div>

      <h1 className="mt-6 font-display text-3xl font-bold">Check your inbox</h1>
      <p className="mx-auto mt-2 max-w-sm text-muted">
        {emailSent === false
          ? 'Your account is created, but we could not send the email just now. Press Resend to try again.'
          : 'We sent a verification link to '}
        {emailSent !== false && <span className="font-semibold text-ink">{email || 'your email address'}</span>}
        {emailSent !== false && '. Click it to activate your account.'}
      </p>

      {email && (
        <button
          onClick={resend}
          disabled={seconds > 0}
          className="mt-8 rounded-full border border-line px-6 py-2.5 text-sm font-semibold transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:text-inherit"
        >
          {seconds > 0 ? `Resend email in ${seconds}s` : 'Resend email'}
        </button>
      )}

      <p className="mt-6 text-sm text-muted">
        Already verified?{' '}
        <Link to="/login" className="font-semibold text-gold underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}