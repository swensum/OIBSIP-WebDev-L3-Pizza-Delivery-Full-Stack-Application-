import { Check, Circle } from 'lucide-react'
import { passwordChecks } from '../../lib/authHelpers.js'

export default function PasswordRules({ password }) {
  if (!password) return null
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1" aria-label="Password requirements">
      {passwordChecks(password).map((c) => (
        <li
          key={c.label}
          className={`flex items-center gap-1.5 text-xs transition-colors ${c.ok ? 'text-basil' : 'text-muted'}`}
        >
          {c.ok ? <Check size={13} strokeWidth={3} aria-hidden /> : <Circle size={11} aria-hidden />}
          {c.label}
        </li>
      ))}
    </ul>
  )
}