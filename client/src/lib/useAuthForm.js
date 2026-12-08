import { useState } from 'react'

export function useAuthForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // Spread onto <AuthField {...bind('email')} />
  const bind = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target
      setValues((v) => ({ ...v, [name]: value }))
      setErrors((er) => (er[name] ? { ...er, [name]: undefined } : er))
    },
  })

  return { values, errors, setErrors, loading, setLoading, bind }
}