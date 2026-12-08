export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

export const passwordChecks = (pw) => [
  { label: 'At least 8 characters', ok: pw.length >= 8 },
  { label: 'A letter', ok: /[A-Za-z]/.test(pw) },
  { label: 'A number', ok: /\d/.test(pw) },
]

export const passwordOk = (pw) => passwordChecks(pw).every((c) => c.ok)

// Fake network delay until the backend exists.
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))