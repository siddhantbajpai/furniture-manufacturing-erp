// backend/src/controllers/bom.controller.js

const prisma = require('../config/database')

/**
 * Add Material to BOM
 * WHY: Create bill of materials for order
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const addBOMItem = async (req, res) => {
  try {
    const {
      orderId,           // Order ID (required)
      materialId,        // Material ID (required)
      quantityRequired,  // Quantity required (required)
      wastagePercent,    // Wastage percentage (optional)
      ratePerUnit,       // Rate per unit (optional, defaults to material price)
      notes              // Notes (optional)
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!orderId || orderId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      })
    }

    if (!materialId || materialId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Material ID is required'
      })
    }

    if (!quantityRequired || quantityRequired <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity required must be greater than 0'
      })
    }

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // Verify material exists
    const material = await prisma.material.findUnique({
      where: { id: materialId }
    })

    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      })
    }

    // Check if BOM item already exists for this order-material combination
    const existingBOMItem = await prisma.bOMItem.findUnique({
      where: {
        orderId_materialId: {
          orderId,
          materialId
        }
      }
    })

    if (existingBOMItem) {
      return res.status(409).json({
        success: false,
        message: 'This material is already added to the BOM for this order'
      })
    }

    // ============================================
    // CALCULATE TOTAL QUANTITY & COST
    // ============================================
    const wastage = wastagePercent || 5  // Default 5% wastage
    const totalQuantity = quantityRequired + (quantityRequired * wastage / 100)
    const rate = ratePerUnit || material.pricePerUnit
    const totalCost = totalQuantity * rate

    // ============================================
    // CREATE BOM ITEM
    // ============================================
    const newBOMItem = await prisma.bOMItem.create({
      data: {
        orderId,
        materialId,
        quantityRequired: parseFloat(quantityRequired),
        wastagePercent: wastage,
        totalQuantity,
        ratePerUnit: rate,
        totalCost,
        notes: notes?.trim() || null
      },
      include: {
        material: {
          select: { id: true, materialCode: true, name: true, unit: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Material added to BOM successfully',
      data: newBOMItem
    })

  } catch (error) {
    console.error('Error in addBOMItem:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to add material to BOM',
      error: error.message
    })
  }
}

/**
 * Get BOM for Order
 * WHY: Display all materials for an order
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getOrderBOM = async (req, res) => {
  try {
    const { orderId } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!orderId || orderId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      })
    }

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ============================================
    // FETCH BOM ITEMS
    // ============================================
    const bomItems = await prisma.bOMItem.findMany({
      where: { orderId },
      include: {
        material: {
          select: { id: true, materialCode: true, name: true, unit: true, currentStock: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    })

    // Calculate totals
    const totalMaterialCost = bomItems.reduce((sum, item) => sum + item.totalCost, 0)
    const totalQuantity = bomItems.reduce((sum, item) => sum + item.totalQuantity, 0)

    res.status(200).json({
      success: true,
      message: 'BOM fetched successfully',
      data: {
        orderId,
        items: bomItems,
        summary: {
          totalItems: bomItems.length,
          totalQuantity,
          totalMaterialCost
        }
      }
    })

  } catch (error) {
    console.error('Error in getOrderBOM:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch BOM',
      error: error.message
    })
  }
}

/**
 * Update BOM Item
 * WHY: Modify material quantity or rate in BOM
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateBOMItem = async (req, res) => {
  try {
    const { bomItemId } = req.params
    const { quantityRequired, wastagePercent, ratePerUnit, notes } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!bomItemId || bomItemId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'BOM Item ID is required'
      })
    }

    const bomItem = await prisma.bOMItem.findUnique({
      where: { id: bomItemId },
      include: { material: true }
    })

    if (!bomItem) {
      return res.status(404).json({
        success: false,
        message: 'BOM Item not found'
      })
    }

    // ============================================
    // BUILD UPDATE DATA
    // ============================================
    const updateData = {}

    if (quantityRequired !== undefined) {
      if (quantityRequired <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Quantity required must be greater than 0'
        })
      }
      updateData.quantityRequired = parseFloat(quantityRequired)
    }

    if (wastagePercent !== undefined) {
      updateData.wastagePercent = wastagePercent
    }

    if (ratePerUnit !== undefined) {
      updateData.ratePerUnit = parseFloat(ratePerUnit)
    }

    if (notes !== undefined) {
      updateData.notes = notes?.trim() || null
    }

    // Recalculate total quantity and cost if needed
    if (updateData.quantityRequired || updateData.wastagePercent || updateData.ratePerUnit) {
      const qty = updateData.quantityRequired || bomItem.quantityRequired
      const wastage = updateData.wastagePercent !== undefined ? updateData.wastagePercent : bomItem.wastagePercent
      const rate = updateData.ratePerUnit || bomItem.ratePerUnit

      updateData.totalQuantity = qty + (qty * wastage / 100)
      updateData.totalCost = updateData.totalQuantity * rate
    }

    // ============================================
    // UPDATE BOM ITEM
    // ============================================
    const updatedBOMItem = await prisma.bOMItem.update({
      where: { id: bomItemId },
      data: updateData,
      include: {
        material: {
          select: { id: true, materialCode: true, name: true, unit: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'BOM Item updated successfully',
      data: updatedBOMItem
    })

  } catch (error) {
    console.error('Error in updateBOMItem:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update BOM Item',
      error: error.message
    })
  }
}

/**
 * Delete BOM Item
 * WHY: Remove material from BOM
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const deleteBOMItem = async (req, res) => {
  try {
    const { bomItemId } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!bomItemId || bomItemId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'BOM Item ID is required'
      })
    }

    const bomItem = await prisma.bOMItem.findUnique({
      where: { id: bomItemId }
    })

    if (!bomItem) {
      return res.status(404).json({
        success: false,
        message: 'BOM Item not found'
      })
    }

    // ============================================
    // DELETE BOM ITEM
    // ============================================
    await prisma.bOMItem.delete({
      where: { id: bomItemId }
    })

    res.status(200).json({
      success: true,
      message: 'BOM Item deleted successfully'
    })

  } catch (error) {
    console.error('Error in deleteBOMItem:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete BOM Item',
      error: error.message
    })
  }
}

module.exports = {
  addBOMItem,
  getOrderBOM,
  updateBOMItem,
  deleteBOMItem
}
