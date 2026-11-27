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

module.exports = { signupUser }
