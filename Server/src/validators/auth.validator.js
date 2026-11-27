'use strict'

const { z } = require('zod')

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password is too long'),
})

// Common login for both roles. `role` selects which login is executed.
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(255),
  password: z.string().min(1, 'Password is required').max(72),
  role: z.enum(['user', 'admin'], { message: "role must be 'user' or 'admin'" }),
})

module.exports = { signupSchema, loginSchema }
