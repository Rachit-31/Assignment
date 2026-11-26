'use strict'

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500
  const isProduction = process.env.NODE_ENV === 'production'

  if (!err.isOperational) {
    // Unexpected bug — log it. Don't leak internals to the client.
    console.error('Unhandled error:', err)
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message: err.isOperational || !isProduction ? err.message : 'Internal server error',
      ...(err.details ? { details: err.details } : {}),
      ...(!isProduction && err.stack ? { stack: err.stack } : {}),
    },
  })
}

module.exports = errorHandler
