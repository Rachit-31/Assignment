'use strict'

const ApiError = require('../utils/ApiError')

/**
 * Validate `req[source]` against a Zod schema.
 * On success, replaces req[source] with the parsed (and stripped) data.
 */
function validate(schema, source = 'body') {
  return function validateMiddleware(req, res, next) {
    const result = schema.safeParse(req[source])

    if (!result.success) {
      return next(ApiError.badRequest('Validation failed', result.error.issues))
    }

    req[source] = result.data
    next()
  }
}

module.exports = { validate }
