'use strict'

require('dotenv').config()

const app = require('./app')
const { pool } = require('./config/db')

const PORT = Number(process.env.PORT) || 5000

async function start() {
  // Verify DB connectivity at boot, but don't hard-crash the API if it's slow.
  try {
    await pool.query('SELECT 1')
    console.log('PostgreSQL connected')
  } catch (err) {
    console.error('PostgreSQL connection failed:', err.message)
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT} [${process.env.NODE_ENV || 'development'}]`)
  })
}

// Graceful shutdown
async function shutdown(signal) {
  console.log(`\n${signal} received — shutting down…`)
  try {
    await pool.end()
  } finally {
    process.exit(0)
  }
}
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

start()
