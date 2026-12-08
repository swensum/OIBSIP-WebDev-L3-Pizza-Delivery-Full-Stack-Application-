import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function AuthField({ label, icon: Icon, error, type = 'text', ...props }) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div
        className={`flex h-12 items-center gap-3 rounded-xl border bg-surface px-4 transition-shadow focus-within:ring-2 ${
          error
            ? 'border-tomato focus-within:ring-tomato/25'
            : 'border-line focus-within:border-gold focus-within:ring-gold/25'
        }`}
      >
        {Icon && <Icon size={18} className="shrink-0 text-muted" aria-hidden />}
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="text-muted transition-colors hover:text-ink"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-tomato">
          {error}
        </p>
      )}
    </div>
  )
}