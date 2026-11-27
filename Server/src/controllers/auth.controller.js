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

async function login(req, res) {
  const { email, password, role } = req.body

  const { user, token } = await authService.login({ email, password, role })

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token },
  })
}

async function me(req, res) {
  const user = await authService.getCurrentUser(req.user.id)
  res.status(200).json({ success: true, data: { user } })
}

module.exports = { signup, login, me }
