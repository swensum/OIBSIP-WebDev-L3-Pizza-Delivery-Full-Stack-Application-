import { io } from 'socket.io-client'

// Created lazily and connected after login so the JWT can be sent in the handshake.
let socket = null

export function connectSocket(token) {
  if (socket) socket.disconnect()
  socket = io(import.meta.env.VITE_SOCKET_URL || '/', {
    auth: { token },
    transports: ['websocket', 'polling'],
  })
  return socket
}

export const getSocket = () => socket

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}
