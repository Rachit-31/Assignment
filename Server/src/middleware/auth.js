'use strict'

const jwt = require('jsonwebtoken')

const ApiError = require('../utils/ApiError')

/**
 * Protect a route: require a valid JWT `Authorization: Bearer <token>`.
 * On success attaches `req.user = { id, role }`.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized('Authentication required'))
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    return next(new Error('JWT_SECRET environment variable is not set'))
  }

  try {
    const payload = jwt.verify(token, secret)
    req.user = { id: payload.sub, role: payload.role }
    return next()
  } catch {
    return next(ApiError.unauthorized('Invalid or expired token'))
  }
}

/**
 * Protect a route by role. Use AFTER requireAuth.
 * `requireRole('admin')` or `requireRole('user', 'admin')`.
 */
function requireRole(...roles) {
  return function requireRoleMiddleware(req, res, next) {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'))
    }
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Requires role: ${roles.join(' or ')}`))
    }
    return next()
  }
}

/** Convenience: require an authenticated ADMIN. */
const requireAdmin = [requireAuth, requireRole('admin')]

module.exports = { requireAuth, requireRole, requireAdmin }
