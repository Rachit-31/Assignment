'use strict'

const { Router } = require('express')

const adminController = require('../controllers/admin.controller')
const { requireAdmin } = require('../middleware/auth')

const router = Router()

// All admin routes require an authenticated ADMIN (requireAdmin =
// requireAuth + requireRole('admin')).
router.get('/users', requireAdmin, adminController.listUsers)

module.exports = router
