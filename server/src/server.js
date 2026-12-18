
import dotenv from 'dotenv'

dotenv.config()

import http from 'http'
import mongoose from 'mongoose'
import app from './app.js'
import { env } from './config/env.js'
import { connectDB } from './config/db.js'
import { initSocket } from './socket.js'
import { startLowStockJob } from './jobs/lowStockJob.js'

async function start() {
  await connectDB()

  const server = http.createServer(app)
  initSocket(server)
  server.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}/api/v1`)
    startLowStockJob()
  })

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`)

    server.close(async () => {
      await mongoose.connection.close()
      process.exit(0)
    })
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

start().catch((err) => {
  console.error('Failed to start server:', err.message)
  process.exit(1)
})
