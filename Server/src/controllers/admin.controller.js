'use strict'

const userRepository = require('../repositories/user.repository')

// Protected admin-only action.
async function listUsers(req, res) {
  const users = await userRepository.findAll()
  res.status(200).json({ success: true, data: { users } })
}

module.exports = { listUsers }
