'use strict'

const { Router } = require('express')

const authController = require('../controllers/auth.controller')
const { validate } = require('../middleware/validate')
const { requireAuth } = require('../middleware/auth')
const { signupSchema, loginSchema } = require('../validators/auth.validator')

const router = Router()

// Register a new regular user. (Admins have no signup; admin-only login.)
router.post('/signup', validate(signupSchema), authController.signup)

// Common login for BOTH roles. Body: { email, password, role: 'user' | 'admin' }.
// `role` selects which login is executed; the account's actual role is verified.
router.post('/login', validate(loginSchema), authController.login)

// Protected route: requires a valid JWT. Returns the current user.
router.get('/me', requireAuth, authController.me)

module.exports = router
