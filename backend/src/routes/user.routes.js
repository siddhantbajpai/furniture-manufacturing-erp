// ==================== USER ROUTES ====================

const express = require('express')
const router = express.Router()

// Import controller
const {
  register,
  login,
  getCurrentUser,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/user.controller')

// Import middleware
const { protect, authorize } = require('../middleware/auth.middleware')

// ==================== PUBLIC ROUTES (No Auth Required) ====================

// POST /api/users/register - Register new user
router.post('/register', register)

// POST /api/users/login - Login user
router.post('/login', login)

// ==================== PROTECTED ROUTES (Auth Required) ====================

// GET /api/users/me - Get current logged in user
router.get('/me', protect, getCurrentUser)

// GET /api/users - Get all users (Admin only)
router.get('/', protect, authorize('admin'), getAllUsers)

// POST /api/users - Create new user (Admin only)
router.post('/', protect, authorize('admin'), createUser)

// PUT /api/users/:id - Update user (Admin only)
router.put('/:id', protect, authorize('admin'), updateUser)

// DELETE /api/users/:id - Delete user (Admin only)
router.delete('/:id', protect, authorize('admin'), deleteUser)

// ==================== EXPORT ====================
module.exports = router