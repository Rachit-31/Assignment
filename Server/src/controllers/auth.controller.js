'use strict'

const authService = require('../services/auth.service')

async function signup(req, res) {
  const { name, email, password } = req.body

  const { user, token } = await authService.signupUser({ name, email, password })

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user, token },
  })
}

module.exports = { signup }
