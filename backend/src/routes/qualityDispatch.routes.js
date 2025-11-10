// backend/src/routes/qualityDispatch.routes.js

const express = require('express')
const router = express.Router()

const {
  createQualityCheck,
  getJobOrderQualityChecks,
  getAllQualityChecks
} = require('../controllers/qualityCheck.controller')

const {
  createDispatch,
  getAllDispatch,
  updateDispatchStatus
} = require('../controllers/dispatch.controller')

// ============================================
// IMPORT MIDDLEWARE
// ============================================
const { protect, authorize } = require('../middleware/auth.middleware')

// ============================================
// QUALITY CHECK ROUTES
// ============================================

// GET /api/quality/checks - Get all quality checks (Protected)
router.get('/checks', protect, getAllQualityChecks)

// POST /api/quality/checks - Create quality check (Protected)
router.post('/checks', protect, createQualityCheck)

// GET /api/quality/job-orders/:jobOrderId/checks - Get quality checks for job order (Protected)
router.get('/job-orders/:jobOrderId/checks', protect, getJobOrderQualityChecks)

// ============================================
// DISPATCH ROUTES
// ============================================

// GET /api/quality/dispatch - Get all dispatch records (Protected)
router.get('/dispatch', protect, getAllDispatch)

// POST /api/quality/dispatch - Create dispatch record (Protected)
router.post('/dispatch', protect, createDispatch)

// PUT /api/quality/dispatch/:id/status - Update dispatch status (Protected)
router.put('/dispatch/:id/status', protect, updateDispatchStatus)

module.exports = router
