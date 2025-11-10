// backend/src/routes/invoicing.routes.js

const express = require('express')
const router = express.Router()

const {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoiceStatus
} = require('../controllers/invoice.controller')

const {
  recordPayment,
  getInvoicePayments,
  getAllPayments
} = require('../controllers/payment.controller')

// ============================================
// IMPORT MIDDLEWARE
// ============================================
const { protect, authorize } = require('../middleware/auth.middleware')

// ============================================
// INVOICE ROUTES
// ============================================

// GET /api/invoices - Get all invoices (Protected)
router.get('/', protect, getAllInvoices)

// POST /api/invoices - Create invoice (Protected)
router.post('/', protect, createInvoice)

// GET /api/invoices/:id - Get invoice by ID (Protected)
router.get('/:id', protect, getInvoiceById)

// PUT /api/invoices/:id/status - Update invoice status (Protected)
router.put('/:id/status', protect, updateInvoiceStatus)

// ============================================
// PAYMENT ROUTES
// ============================================

// GET /api/invoices/:invoiceId/payments - Get payments for invoice (Protected)
router.get('/:invoiceId/payments', protect, getInvoicePayments)

// POST /api/invoices/:invoiceId/payments - Record payment (Protected)
router.post('/:invoiceId/payments', protect, recordPayment)

// GET /api/payments - Get all payments (Protected)
router.get('/payments', protect, getAllPayments)

module.exports = router
