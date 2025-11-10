// backend/src/controllers/materialCategory.controller.js

const prisma = require('../config/database')
const { sanitizeString } = require('../utils/validators')

/**
 * Create Material Category
 * WHY: Organize materials by category for better management
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      })
    }

    // Check if category already exists
    const existingCategory = await prisma.materialCategory.findUnique({
      where: { name: name.trim() }
    })

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'Category already exists'
      })
    }

    // ============================================
    // CREATE CATEGORY
    // ============================================
    const newCategory = await prisma.materialCategory.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null
      }
    })

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory
    })

  } catch (error) {
    console.error('Error in createCategory:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    })
  }
}

/**
 * Get All Material Categories
 * WHY: Display all available categories for selection
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllCategories = async (req, res) => {
  try {
    const { search, isActive } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {}

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true'
    }

    // ============================================
    // FETCH CATEGORIES
    // ============================================
    const categories = await prisma.materialCategory.findMany({
      where: whereClause,
      include: {
        _count: {
          select: { materials: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    })

    const totalCount = await prisma.materialCategory.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Categories fetched successfully',
      data: categories,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllCategories:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    })
  }
}

/**
 * Get Category by ID
 * WHY: Fetch single category with related materials
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category ID is required'
      })
    }

    // ============================================
    // FETCH CATEGORY WITH MATERIALS
    // ============================================
    const category = await prisma.materialCategory.findUnique({
      where: { id },
      include: {
        materials: {
          where: { isDeleted: false },  // ✅ Exclude soft-deleted materials
          select: {
            id: true,
            materialCode: true,
            name: true,
            unit: true,
            currentStock: true,
            pricePerUnit: true,
            isActive: true
          }
        },
        _count: {
          select: { materials: true }
        }
      }
    })

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Category details fetched successfully',
      data: category
    })

  } catch (error) {
    console.error('Error in getCategoryById:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category details',
      error: error.message
    })
  }
}

/**
 * Update Material Category
 * WHY: Modify category information
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params
    const { name, description, isActive } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category ID is required'
      })
    }

    const existingCategory = await prisma.materialCategory.findUnique({
      where: { id }
    })

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      })
    }

    // ============================================
    // BUILD UPDATE DATA
    // ============================================
    const updateData = {}

    if (name) {
      // Check if new name already exists (and it's not the same category)
      const duplicateName = await prisma.materialCategory.findUnique({
        where: { name: name.trim() }
      })

      if (duplicateName && duplicateName.id !== id) {
        return res.status(409).json({
          success: false,
          message: 'Category name already exists'
        })
      }

      updateData.name = name.trim()
    }

    if (description !== undefined) {
      updateData.description = description?.trim() || null
    }

    if (isActive !== undefined) {
      updateData.isActive = isActive
    }

    // ============================================
    // UPDATE CATEGORY
    // ============================================
    const updatedCategory = await prisma.materialCategory.update({
      where: { id },
      data: updateData
    })

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory
    })

  } catch (error) {
    console.error('Error in updateCategory:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message
    })
  }
}

/**
 * Delete Material Category
 * WHY: Remove category (only if no materials)
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category ID is required'
      })
    }

    const existingCategory = await prisma.materialCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { materials: true }
        }
      }
    })

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      })
    }

    // ============================================
    // CHECK FOR MATERIALS
    // ============================================
    // WHY: Can't delete category if it has materials
    if (existingCategory._count.materials > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${existingCategory._count.materials} materials. Please move or delete materials first.`
      })
    }

    // ============================================
    // DELETE CATEGORY
    // ============================================
    await prisma.materialCategory.delete({
      where: { id }
    })

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    })

  } catch (error) {
    console.error('Error in deleteCategory:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    })
  }
}

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
}
