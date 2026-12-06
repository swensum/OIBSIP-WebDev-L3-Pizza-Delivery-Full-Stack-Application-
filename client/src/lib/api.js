import axios from 'axios'

// All requests go through the Vite proxy in development (see vite.config.js).
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true, // sends the httpOnly refresh-token cookie
})

// The access token is kept in memory only. The auth feature sets it after login.
let accessToken = null
export const setAccessToken = (token) => {
  accessToken = token
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})
