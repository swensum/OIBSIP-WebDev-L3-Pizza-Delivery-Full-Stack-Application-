import { io } from 'socket.io-client'
import { getAccessToken, refreshSession } from './api.js'

let socket = null

// One shared connection for the whole app. Call it after the user is signed in.
export function connectSocket() {
  if (socket) return socket

  socket = io(import.meta.env.VITE_SOCKET_URL || '/', {
    auth: (cb) => cb({ token: getAccessToken() }), // read fresh on every (re)connect
    transports: ['websocket', 'polling'],
  })

  socket.on('connect_error', (err) => {
    if (err.message !== 'unauthorized') return
    // Token expired: renew the session, then try again
    refreshSession()
      .then(() => setTimeout(() => socket?.connect(), 500))
      .catch(() => {})
  })

  return socket
}

export const getSocket = () => socket

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}