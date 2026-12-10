import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import routes from './routes/index.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: env.clientUrl, credentials: true })) // credentials: lets the refresh cookie travel
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
if (!env.isProd) app.use(morgan('dev'))

// Basic protection against abuse. Auth routes get a stricter limit later.
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }))

app.use('/api/v1', routes)

app.use(notFound)
app.use(errorHandler)

export default app