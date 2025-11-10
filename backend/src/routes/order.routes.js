// backend/src/routes/order.routes.js

const express = require('express')
const router = express.Router()

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  updateOrderStatus,
  deleteOrder
} = require('../controllers/order.controller')

const {
  addBOMItem,
  getOrderBOM,
  updateBOMItem,
  deleteBOMItem
} = require('../controllers/bom.controller')

// ============================================
// IMPORT MIDDLEWARE
// ============================================
// WHY: Protect order routes with authentication
const { protect, authorize } = require('../middleware/auth.middleware')

// ============================================
// ORDER ROUTES
// ============================================

// GET /api/orders - Get all orders (Protected)
router.get('/', protect, getAllOrders)

// POST /api/orders - Create order (Protected)
router.post('/', protect, createOrder)

// GET /api/orders/:id - Get order by ID (Protected)
router.get('/:id', protect, getOrderById)

// PUT /api/orders/:id - Update order (Protected)
router.put('/:id', protect, updateOrder)

// PUT /api/orders/:id/status - Update order status (Protected)
router.put('/:id/status', protect, updateOrderStatus)

// DELETE /api/orders/:id - Delete order (Protected)
router.delete('/:id', protect, deleteOrder)

// ============================================
// BOM ROUTES
// ============================================

// GET /api/orders/:orderId/bom - Get BOM for order (Protected)
router.get('/:orderId/bom', protect, getOrderBOM)

// POST /api/orders/:orderId/bom - Add material to BOM (Protected)
router.post('/:orderId/bom', protect, addBOMItem)

// PUT /api/orders/bom/:bomItemId - Update BOM item (Protected)
router.put('/bom/:bomItemId', protect, updateBOMItem)

// DELETE /api/orders/bom/:bomItemId - Delete BOM item (Protected)
router.delete('/bom/:bomItemId', protect, deleteBOMItem)

module.exports = router
