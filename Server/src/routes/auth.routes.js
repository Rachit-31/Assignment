'use strict'

const { Router } = require('express')

const authController = require('../controllers/auth.controller')
const { validate } = require('../middleware/validate')
const { signupSchema } = require('../validators/auth.validator')

const router = Router()

// Register a new regular user. (Admins have no signup; admin-only login.)
router.post('/signup', validate(signupSchema), authController.signup)

module.exports = router
