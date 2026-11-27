'use strict'

const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || undefined,
  ssl:
    process.env.PGSSLMODE === 'require' ||
    (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('sslmode=require'))
      ? { rejectUnauthorized: false }
      : undefined,
  max: Number(process.env.PG_POOL_MAX) || 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error', err)
})

module.exports = { pool }
