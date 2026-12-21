import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || '/api/v1'

// Normal client: adds the access token and retries once after a refresh.
export const api = axios.create({ baseURL, withCredentials: true })

// Plain client used only for the refresh call (no interceptors, so no loops).
const plain = axios.create({ baseURL, withCredentials: true })

// The access token is kept in memory only.
let accessToken = null
export const setAccessToken = (token) => {
  accessToken = token
}
export const getAccessToken = () => accessToken
// AuthContext registers this so the UI signs out when a session cannot be renewed.
let onSessionLost = null
export const setSessionLostHandler = (fn) => {
  onSessionLost = fn
}

// Only one refresh request at a time; everyone waiting shares its result.
let refreshing = null
export function refreshSession() {
  refreshing ??= plain
    .post('/auth/refresh')
    .then((res) => {
      accessToken = res.data.accessToken
      return res.data
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const isAuthCall = /^\/auth\/(login|admin\/login|register|refresh|logout|forgot-password|reset-password|verify-email|resend-verification)/.test(
  original?.url ?? '',
)

    // Access token expired: renew it once, then repeat the request.
    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true
      try {
        await refreshSession()
        return api(original)
      } catch {
        accessToken = null
        onSessionLost?.()
      }
    }
    return Promise.reject(error)
  },
)