import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

export function notFound(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`))
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500
  let message = err.message || 'Something went wrong'
  let details = err.details

  if (err instanceof ZodError) {
    status = 400
    message = 'Please check the highlighted fields'
    details = Object.fromEntries(err.issues.map((i) => [i.path.join('.'), i.message]))
  } else if (err.name === 'ValidationError') {
    // Mongoose validation
    status = 400
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]))
  } else if (err.code === 11000) {
    // Mongo duplicate key
    status = 409
    message = `${Object.keys(err.keyValue || {})[0] || 'Value'} already exists`
  } else if (err.name === 'CastError') {
    status = 400
    message = 'Invalid id'
  }

  if (status >= 500) console.error(err)

  res.status(status).json({
    message: status >= 500 && env.isProd ? 'Something went wrong' : message,
    ...(details && { details }),
    ...(!env.isProd && status >= 500 && { stack: err.stack }),
  })
}