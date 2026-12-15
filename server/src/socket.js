import jwt from 'jsonwebtoken'
import { Server } from 'socket.io'
import { env } from './config/env.js'
import User from './models/User.js'

let io

export function initSocket(httpServer) {
  io = new Server(httpServer, { cors: { origin: env.clientUrl, credentials: true } })

  // Every connection must present a valid access token
  io.use(async (socket, next) => {
    try {
      const payload = jwt.verify(socket.handshake.auth?.token, env.jwt.accessSecret)
      const user = await User.findById(payload.sub).select('role')
      if (!user) return next(new Error('unauthorized'))
      socket.data.user = { id: user.id, role: user.role }
      next()
    } catch {
      next(new Error('unauthorized'))
    }
  })

  io.on('connection', (socket) => {
    const { id, role } = socket.data.user
    socket.join(role === 'admin' ? 'admins' : `user:${id}`)
    if (!env.isProd) console.log(`Socket connected: ${role} ${id}`)
  })

  return io
}

export const emitToUser = (userId, event, payload) => io?.to(`user:${userId}`).emit(event, payload)
export const emitToAdmins = (event, payload) => io?.to('admins').emit(event, payload)