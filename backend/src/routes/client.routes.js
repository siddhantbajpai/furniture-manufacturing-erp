const express = require('express')
const router = express.Router()

const {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient
} = require('../controllers/client.controller')

// ============================================
// IMPORT MIDDLEWARE
// ============================================
// WHY: Protect client routes with authentication
const { protect, authorize } = require('../middleware/auth.middleware')

// ============================================
// CLIENT ROUTES
// ============================================

// GET /api/clients - Get all clients (Protected)
router.get('/', protect, getAllClients)

// POST /api/clients - Create new client (Protected)
router.post('/', protect, createClient)

// GET /api/clients/:id - Get client by ID (Protected)
router.get('/:id', protect, getClientById)

// PUT /api/clients/:id - Update client (Protected)
router.put('/:id', protect, updateClient)

// DELETE /api/clients/:id - Delete client (Protected)
router.delete('/:id', protect, deleteClient)

module.exports = router