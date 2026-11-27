'use strict'

const { pool } = require('../config/db')

// Never SELECT/return password_hash to callers.
const PUBLIC_USER_COLUMNS = 'id, name, email, role, created_at, updated_at'

async function findByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1 LIMIT 1', [email])
  return rows[0] ?? null
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
    [id],
  )
  return rows[0] ?? null
}

async function createUser({ name, email, passwordHash, role = 'user' }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [name, email, passwordHash, role],
  )
  return rows[0]
}

async function findAll() {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users ORDER BY created_at DESC`,
  )
  return rows
}

module.exports = { findByEmail, findById, findAll, createUser }
