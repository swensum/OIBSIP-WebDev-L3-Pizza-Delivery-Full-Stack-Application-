import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CircleCheck, CircleX, Loader2 } from 'lucide-react'
import { api } from '../../lib/api.js'
import { apiMessage } from '../../lib/apiError.js'

export default function VerifyLink() {
  const { token } = useParams()
  const [status, setStatus] = useState('loading') // loading | success | error
  const [message, setMessage] = useState('')
  const ran = useRef(false) // the link works only once, so never call the API twice

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    api
      .post('/auth/verify-email', { token })
      .then(() => setStatus('success'))
      .catch((err) => {
        setMessage(apiMessage(err))
        setStatus('error')
      })
  }, [token])

  if (status === 'loading') {
    return (
      <div className="text-center" role="status">
        <Loader2 size={40} className="mx-auto animate-spin text-gold" aria-hidden />
        <h1 className="mt-6 font-display text-3xl font-bold">Verifying your email...</h1>
      </div>
    )
  }

  const ok = status === 'success'
  const Icon = ok ? CircleCheck : CircleX

  return (
    <div className="text-center">
      <div
        className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
          ok ? 'bg-basil/15 text-basil' : 'bg-tomato/15 text-tomato'
        }`}
      >
        <Icon size={38} aria-hidden />
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold">{ok ? 'Email verified' : 'Link problem'}</h1>
      <p className="mx-auto mt-2 max-w-sm text-muted">
        {ok
          ? 'Your account is ready. Sign in to start ordering.'
          : `${message}. Try signing in and we will offer to send you a new link.`}
      </p>
      <Link
        to="/login"
        className="mt-8 inline-block rounded-full bg-tomato px-8 py-3 font-semibold text-white transition-transform hover:scale-105"
      >
        Go to sign in
      </Link>
    </div>
  )
}