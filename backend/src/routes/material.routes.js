// backend/src/routes/material.routes.js

const express = require('express')
const router = express.Router()

const {
  createMaterial,
  getAllMaterials,
  getMaterialById,
  updateMaterial,
  updateMaterialStock,
  deleteMaterial
} = require('../controllers/material.controller')

const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
} = require('../controllers/materialCategory.controller')

// ============================================
// IMPORT MIDDLEWARE
// ============================================
// WHY: Protect material routes with authentication
const { protect, authorize } = require('../middleware/auth.middleware')

// ============================================
// MATERIAL CATEGORY ROUTES
// ============================================

// GET /api/materials/categories - Get all categories (Protected)
router.get('/categories', protect, getAllCategories)

// POST /api/materials/categories - Create category (Protected)
router.post('/categories', protect, createCategory)

// GET /api/materials/categories/:id - Get category by ID (Protected)
router.get('/categories/:id', protect, getCategoryById)

// PUT /api/materials/categories/:id - Update category (Protected)
router.put('/categories/:id', protect, updateCategory)

// DELETE /api/materials/categories/:id - Delete category (Protected)
router.delete('/categories/:id', protect, deleteCategory)

// ============================================
// MATERIAL ROUTES
// ============================================

// GET /api/materials - Get all materials (Protected)
router.get('/', protect, getAllMaterials)

// POST /api/materials - Create material (Protected)
router.post('/', protect, createMaterial)

// GET /api/materials/:id - Get material by ID (Protected)
router.get('/:id', protect, getMaterialById)

// PUT /api/materials/:id - Update material (Protected)
router.put('/:id', protect, updateMaterial)

// PUT /api/materials/:id/stock - Update material stock (Protected)
router.put('/:id/stock', protect, updateMaterialStock)

// DELETE /api/materials/:id - Delete material (Protected)
router.delete('/:id', protect, deleteMaterial)

module.exports = router
