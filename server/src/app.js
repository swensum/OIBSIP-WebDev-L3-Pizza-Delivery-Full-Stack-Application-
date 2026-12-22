import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import routes from './routes/index.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import path from 'path'
import { fileURLToPath } from 'url'

const app = express()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
app.set('trust proxy', 1) // the host's proxy sits in front of the app (needed for rate limiting and secure cookies)

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        connectSrc: ["'self'", 'wss:', 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://*.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
      },
    },
    // Razorpay opens helper windows (3-D Secure, UPI apps), so allow popups
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  }),
)
app.use(cors({ origin: env.clientUrl, credentials: true })) // credentials: lets the refresh cookie travel
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
if (!env.isProd) app.use(morgan('dev'))

// Basic protection against abuse. Auth routes get a stricter limit later.
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }))

app.use('/api/v1', routes)
if (env.isProd) {
  const dist = path.resolve(__dirname, '../../client/dist')
  app.use(express.static(dist))
  app.get(/^\/(?!api\/|socket\.io\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')))
}
app.use(notFound)
app.use(errorHandler)

export default app