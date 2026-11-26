'use strict'

const { Pool } = require('pg')

/**
 * PostgreSQL connection pool.
 * Uses DATABASE_URL if set, otherwise standard PG* env vars
 * (PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE) which `pg` reads itself.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || undefined,
  // Most managed Postgres providers require SSL.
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
  // Never crash the process on an idle client error.
  console.error('Unexpected PostgreSQL pool error', err)
})

module.exports = { pool }
