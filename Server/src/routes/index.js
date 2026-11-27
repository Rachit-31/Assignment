'use strict'

const { Router } = require('express')

const router = Router()

// Auth (user signup, etc.)
router.use('/auth', require('./auth.routes'))

// Mount feature routers here, e.g.:
// router.use('/tickets', require('./ticket.routes'))
// router.use('/comments', require('./comment.routes'))
// router.use('/admin', require('./admin.routes'))

module.exports = router
