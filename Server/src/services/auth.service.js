'use strict'

const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const userRepository = require('../repositories/user.repository')
const ApiError = require('../utils/ApiError')

const SALT_ROUNDS = 12
const PG_UNIQUE_VIOLATION = '23505'

function signToken(user) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set')
  }
  return jwt.sign(
    { sub: user.id, role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  )
}

async function signupUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()

  const existing = await userRepository.findByEmail(normalizedEmail)
  if (existing) {
    throw ApiError.conflict('An account with this email already exists')
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

  let user
  try {
    user = await userRepository.createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'user',
    })
  } catch (err) {
    if (err && err.code === PG_UNIQUE_VIOLATION) {
      throw ApiError.conflict('An account with this email already exists')
    }
    throw err
  }

  const token = signToken(user)
  return { user, token }
}

/**
 * Common login for BOTH roles. `role` is 'user' or 'admin' — it selects
 * which login is being executed; we then verify the account's actual role
 * matches it. Credentials are checked before the role, and errors are
 * generic where it avoids revealing account existence.
 */
async function login({ email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase()

  const user = await userRepository.findByEmail(normalizedEmail)
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password')
  }

  const passwordOk = await bcrypt.compare(password, user.password_hash)
  if (!passwordOk) {
    throw ApiError.unauthorized('Invalid email or password')
  }

  // Which login is executed? Require the account to actually have that role.
  if (user.role !== role) {
    throw ApiError.forbidden(
      role === 'admin'
        ? 'This account is not an admin. Use the user login.'
        : 'This account is not a regular user. Use the admin login.',
    )
  }

  const token = signToken(user)
  return { user: sanitizeUser(user), token }
}

// Strip secrets before returning a user.
function sanitizeUser(user) {
  // eslint-disable-next-line no-unused-vars
  const { password_hash, ...safeUser } = user
  return safeUser
}

async function getCurrentUser(id) {
  const user = await userRepository.findById(id)
  if (!user) {
    throw ApiError.unauthorized('Authentication required')
  }
  return sanitizeUser(user)
}

module.exports = { signupUser, login, getCurrentUser }
