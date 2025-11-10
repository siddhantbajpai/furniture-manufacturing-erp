// backend/src/controllers/material.controller.js

const prisma = require('../config/database')
const { validatePhone } = require('../utils/validators')

/**
 * Generate Material Code
 * Format: MAT-YYYYMMDD-XXXXX (e.g., MAT-20241107-A1B2C)
 * WHY: Timestamp-based + random suffix ensures uniqueness and readability
 * @returns {string} - Unique material code
 */
function generateMaterialCode() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  // Generate random suffix (5 characters: letters + numbers)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `MAT-${dateStr}-${suffix}`
}

/**
 * Create Material
 * WHY: Add new material to inventory
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createMaterial = async (req, res) => {
  try {
    const {
      name,              // Material name (required)
      categoryId,        // Category ID (required)
      specifications,    // JSON specifications (optional)
      unit,              // Unit of measurement (required)
      currentStock,      // Current stock (optional)
      minStock,          // Minimum stock level (optional)
      maxStock,          // Maximum stock level (optional)
      reorderLevel,      // Reorder level (optional)
      pricePerUnit,      // Price per unit (required)
      currency,          // Currency (optional)
      supplierName,      // Supplier name (optional)
      supplierContact,   // Supplier contact (optional)
      leadTimeDays,      // Lead time in days (optional)
      imageUrl           // Image URL (optional)
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Material name is required'
      })
    }

    if (!categoryId || categoryId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category ID is required'
      })
    }

    if (!unit || unit.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Unit is required (e.g., kg, meter, piece)'
      })
    }

    if (pricePerUnit === undefined || pricePerUnit === null || pricePerUnit < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price per unit is required and must be positive'
      })
    }

    // Verify category exists
    const category = await prisma.materialCategory.findUnique({
      where: { id: categoryId }
    })

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      })
    }

    // Validate supplier contact if provided
    if (supplierContact && !validatePhone(supplierContact)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid supplier contact format'
      })
    }

    // ============================================
    // GENERATE UNIQUE MATERIAL CODE
    // ============================================
    let materialCode = generateMaterialCode()
    let existingMaterial = await prisma.material.findUnique({
      where: { materialCode }
    })
    
    let retries = 0
    while (existingMaterial && retries < 5) {
      materialCode = generateMaterialCode()
      existingMaterial = await prisma.material.findUnique({
        where: { materialCode }
      })
      retries++
    }

    if (existingMaterial) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique material code'
      })
    }

    // ============================================
    // CREATE MATERIAL
    // ============================================
    const newMaterial = await prisma.material.create({
      data: {
        materialCode,
        name: name.trim(),
        categoryId,
        specifications: specifications || null,
        unit: unit.trim(),
        currentStock: currentStock || 0,
        minStock: minStock || 0,
        maxStock: maxStock || null,
        reorderLevel: reorderLevel || null,
        pricePerUnit: parseFloat(pricePerUnit),
        currency: currency || 'INR',
        supplierName: supplierName?.trim() || null,
        supplierContact: supplierContact ? supplierContact.replace(/\D/g, '') : null,
        leadTimeDays: leadTimeDays || null,
        imageUrl: imageUrl || null
      },
      include: {
        category: {
          select: { id: true, name: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Material created successfully',
      data: newMaterial
    })

  } catch (error) {
    console.error('Error in createMaterial:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create material',
      error: error.message
    })
  }
}

/**
 * Get All Materials
 * WHY: Display all materials with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllMaterials = async (req, res) => {
  try {
    const { search, categoryId, isActive, lowStock } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {
      isDeleted: false  // ✅ Exclude soft-deleted materials
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { materialCode: { contains: search, mode: 'insensitive' } },
        { supplierName: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (categoryId) {
      whereClause.categoryId = categoryId
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true'
    }

    // ============================================
    // FETCH MATERIALS
    // ============================================
    let materials = await prisma.material.findMany({
      where: whereClause,
      include: {
        category: {
          select: { id: true, name: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // ✅ Filter low stock if requested
    if (lowStock === 'true') {
      materials = materials.filter(m => m.currentStock <= m.minStock)
    }

    const totalCount = materials.length

    res.status(200).json({
      success: true,
      message: 'Materials fetched successfully',
      data: materials,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllMaterials:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch materials',
      error: error.message
    })
  }
}

/**
 * Get Material by ID
 * WHY: Fetch single material with all details
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getMaterialById = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Material ID is required'
      })
    }

    // ============================================
    // FETCH MATERIAL
    // ============================================
    const material = await prisma.material.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, name: true }
        }
      }
    })

    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // ✅ Don't return soft-deleted materials
    if (material.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Material details fetched successfully',
      data: material
    })

  } catch (error) {
    console.error('Error in getMaterialById:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch material details',
      error: error.message
    })
  }
}

/**
 * Update Material
 * WHY: Modify material information and inventory
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateMaterial = async (req, res) => {
  try {
    const { id } = req.params
    const {
      name,
      categoryId,
      specifications,
      unit,
      currentStock,
      minStock,
      maxStock,
      reorderLevel,
      pricePerUnit,
      currency,
      supplierName,
      supplierContact,
      leadTimeDays,
      imageUrl,
      isActive
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Material ID is required'
      })
    }

    const existingMaterial = await prisma.material.findUnique({
      where: { id }
    })

    if (!existingMaterial) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // ✅ Don't allow updating soft-deleted materials
    if (existingMaterial.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // ============================================
    // BUILD UPDATE DATA
    // ============================================
    const updateData = {}

    if (name) updateData.name = name.trim()
    
    if (categoryId) {
      const category = await prisma.materialCategory.findUnique({
        where: { id: categoryId }
      })
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        })
      }
      updateData.categoryId = categoryId
    }

    if (specifications !== undefined) updateData.specifications = specifications
    if (unit) updateData.unit = unit.trim()
    if (currentStock !== undefined) updateData.currentStock = parseFloat(currentStock)
    if (minStock !== undefined) updateData.minStock = parseFloat(minStock)
    if (maxStock !== undefined) updateData.maxStock = maxStock ? parseFloat(maxStock) : null
    if (reorderLevel !== undefined) updateData.reorderLevel = reorderLevel ? parseFloat(reorderLevel) : null
    
    if (pricePerUnit !== undefined) {
      if (pricePerUnit < 0) {
        return res.status(400).json({
          success: false,
          message: 'Price per unit must be positive'
        })
      }
      updateData.pricePerUnit = parseFloat(pricePerUnit)
    }

    if (currency) updateData.currency = currency
    if (supplierName !== undefined) updateData.supplierName = supplierName?.trim() || null
    
    if (supplierContact !== undefined) {
      if (supplierContact && !validatePhone(supplierContact)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid supplier contact format'
        })
      }
      updateData.supplierContact = supplierContact ? supplierContact.replace(/\D/g, '') : null
    }

    if (leadTimeDays !== undefined) updateData.leadTimeDays = leadTimeDays ? parseInt(leadTimeDays) : null
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl || null
    if (isActive !== undefined) updateData.isActive = isActive

    // ============================================
    // UPDATE MATERIAL
    // ============================================
    const updatedMaterial = await prisma.material.update({
      where: { id },
      data: updateData,
      include: {
        category: {
          select: { id: true, name: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Material updated successfully',
      data: updatedMaterial
    })

  } catch (error) {
    console.error('Error in updateMaterial:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update material',
      error: error.message
    })
  }
}

/**
 * Update Material Stock
 * WHY: Adjust inventory levels
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateMaterialStock = async (req, res) => {
  try {
    const { id } = req.params
    const { quantity, type } = req.body  // type: 'add' or 'subtract'

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Material ID is required'
      })
    }

    if (quantity === undefined || quantity === null || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity is required and must be positive'
      })
    }

    if (!type || !['add', 'subtract'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be "add" or "subtract"'
      })
    }

    const material = await prisma.material.findUnique({
      where: { id }
    })

    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // ============================================
    // UPDATE STOCK
    // ============================================
    const newStock = type === 'add' 
      ? material.currentStock + parseFloat(quantity)
      : material.currentStock - parseFloat(quantity)

    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock'
      })
    }

    const updatedMaterial = await prisma.material.update({
      where: { id },
      data: {
        currentStock: newStock
      },
      include: {
        category: {
          select: { id: true, name: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: `Stock ${type === 'add' ? 'added' : 'subtracted'} successfully`,
      data: updatedMaterial
    })

  } catch (error) {
    console.error('Error in updateMaterialStock:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update material stock',
      error: error.message
    })
  }
}

/**
 * Delete Material (Soft Delete)
 * WHY: Remove material from inventory
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Material ID is required'
      })
    }

    const material = await prisma.material.findUnique({
      where: { id }
    })

    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // ✅ Don't allow deleting soft-deleted materials
    if (material.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // ============================================
    // SOFT DELETE
    // ============================================
    const deletedMaterial = await prisma.material.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date()
      }
    })

    res.status(200).json({
      success: true,
      message: 'Material deleted successfully',
      data: deletedMaterial
    })

  } catch (error) {
    console.error('Error in deleteMaterial:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete material',
      error: error.message
    })
  }
}

module.exports = {
  createMaterial,
  getAllMaterials,
  getMaterialById,
  updateMaterial,
  updateMaterialStock,
  deleteMaterial
}
