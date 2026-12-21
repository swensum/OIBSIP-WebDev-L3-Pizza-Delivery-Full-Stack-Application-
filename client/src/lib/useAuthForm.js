import { useState } from 'react'

export function useAuthForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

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

  const reset = () => {
    setValues(initial)
    setErrors({})
  }

  return { values, errors, setErrors, loading, setLoading, bind, reset }
}