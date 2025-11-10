// backend/src/routes/jobOrder.routes.js

const express = require('express')
const router = express.Router()

const {
  createJobOrder,
  getAllJobOrders,
  getJobOrderById,
  updateJobOrderStatus,
  addProductionLog
} = require('../controllers/jobOrder.controller')

// ============================================
// IMPORT MIDDLEWARE
// ============================================
const { protect, authorize } = require('../middleware/auth.middleware')

// ============================================
// JOB ORDER ROUTES
// ============================================

// GET /api/job-orders - Get all job orders (Protected)
router.get('/', protect, getAllJobOrders)

// POST /api/job-orders - Create job order (Protected)
router.post('/', protect, createJobOrder)

// GET /api/job-orders/:id - Get job order by ID (Protected)
router.get('/:id', protect, getJobOrderById)

// PUT /api/job-orders/:id/status - Update job order status (Protected)
router.put('/:id/status', protect, updateJobOrderStatus)

// POST /api/job-orders/:jobOrderId/logs - Add production log (Protected)
router.post('/:jobOrderId/logs', protect, addProductionLog)

module.exports = router
