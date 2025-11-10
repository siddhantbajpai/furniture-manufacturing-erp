// backend/src/controllers/jobOrder.controller.js

const prisma = require('../config/database')

/**
 * Generate Job Order Number
 * Format: JO-YYYYMMDD-XXXXX (e.g., JO-20241107-A1B2C)
 * WHY: Timestamp-based + random suffix ensures uniqueness
 * @returns {string} - Unique job order number
 */
function generateJobOrderNumber() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `JO-${dateStr}-${suffix}`
}

/**
 * Create Job Order from Order
 * WHY: Create production job order from approved order
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createJobOrder = async (req, res) => {
  try {
    const {
      orderId,              // Order ID (required)
      productionStartDate,  // Production start date (optional)
      estimatedEndDate,     // Estimated end date (optional)
      priority,             // Priority (optional)
      notes                 // Notes (optional)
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

    // Verify order exists and is approved
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { bomItems: true }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    if (order.status !== 'costing_approved') {
      return res.status(400).json({
        success: false,
        message: 'Order must be costing approved before creating job order'
      })
    }

    if (order.bomItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must have BOM items before creating job order'
      })
    }

    // ============================================
    // GENERATE UNIQUE JOB ORDER NUMBER
    // ============================================
    let jobOrderNumber = generateJobOrderNumber()
    let existingJobOrder = await prisma.jobOrder.findUnique({
      where: { jobOrderNumber }
    })
    
    let retries = 0
    while (existingJobOrder && retries < 5) {
      jobOrderNumber = generateJobOrderNumber()
      existingJobOrder = await prisma.jobOrder.findUnique({
        where: { jobOrderNumber }
      })
      retries++
    }

    if (existingJobOrder) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique job order number'
      })
    }

    // ============================================
    // CREATE JOB ORDER
    // ============================================
    const newJobOrder = await prisma.jobOrder.create({
      data: {
        jobOrderNumber,
        orderId,
        status: 'pending',
        priority: priority || 'normal',
        productionStartDate: productionStartDate ? new Date(productionStartDate) : null,
        estimatedEndDate: estimatedEndDate ? new Date(estimatedEndDate) : null,
        notes: notes?.trim() || null,
        createdById: req.user.id
      },
      include: {
        order: {
          select: { id: true, orderNumber: true, itemName: true, quantity: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Job order created successfully',
      data: newJobOrder
    })

  } catch (error) {
    console.error('Error in createJobOrder:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create job order',
      error: error.message
    })
  }
}

/**
 * Get All Job Orders
 * WHY: Display all job orders with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllJobOrders = async (req, res) => {
  try {
    const { search, status, priority, orderId } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {
      isDeleted: false
    }

    if (search) {
      whereClause.OR = [
        { jobOrderNumber: { contains: search, mode: 'insensitive' } },
        { order: { itemName: { contains: search, mode: 'insensitive' } } }
      ]
    }

    if (status) {
      whereClause.status = status
    }

    if (priority) {
      whereClause.priority = priority
    }

    if (orderId) {
      whereClause.orderId = orderId
    }

    // ============================================
    // FETCH JOB ORDERS
    // ============================================
    const jobOrders = await prisma.jobOrder.findMany({
      where: whereClause,
      include: {
        order: {
          select: { id: true, orderNumber: true, itemName: true, quantity: true, clientId: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: { productionLogs: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const totalCount = await prisma.jobOrder.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Job orders fetched successfully',
      data: jobOrders,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllJobOrders:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job orders',
      error: error.message
    })
  }
}

/**
 * Get Job Order by ID
 * WHY: Fetch single job order with all details
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getJobOrderById = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Job Order ID is required'
      })
    }

    // ============================================
    // FETCH JOB ORDER
    // ============================================
    const jobOrder = await prisma.jobOrder.findUnique({
      where: { id },
      include: {
        order: true,
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        productionLogs: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!jobOrder) {
      return res.status(404).json({
        success: false,
        message: 'Job order not found'
      })
    }

    if (jobOrder.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Job order not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Job order details fetched successfully',
      data: jobOrder
    })

  } catch (error) {
    console.error('Error in getJobOrderById:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job order details',
      error: error.message
    })
  }
}

/**
 * Update Job Order Status
 * WHY: Change job order status (pending → in_progress → completed)
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateJobOrderStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status, remarks } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Job Order ID is required'
      })
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      })
    }

    const validStatuses = ['pending', 'in_progress', 'completed', 'on_hold', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      })
    }

    const jobOrder = await prisma.jobOrder.findUnique({
      where: { id }
    })

    if (!jobOrder) {
      return res.status(404).json({
        success: false,
        message: 'Job order not found'
      })
    }

    // ============================================
    // UPDATE STATUS
    // ============================================
    const updatedJobOrder = await prisma.jobOrder.update({
      where: { id },
      data: {
        status,
        actualEndDate: status === 'completed' ? new Date() : null
      },
      include: {
        order: {
          select: { id: true, orderNumber: true, itemName: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Job order status updated successfully',
      data: updatedJobOrder
    })

  } catch (error) {
    console.error('Error in updateJobOrderStatus:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update job order status',
      error: error.message
    })
  }
}

/**
 * Add Production Log
 * WHY: Track production progress
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const addProductionLog = async (req, res) => {
  try {
    const { jobOrderId } = req.params
    const { description, quantityCompleted, issues, notes } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!jobOrderId || jobOrderId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Job Order ID is required'
      })
    }

    if (!description || description.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Description is required'
      })
    }

    const jobOrder = await prisma.jobOrder.findUnique({
      where: { id: jobOrderId }
    })

    if (!jobOrder) {
      return res.status(404).json({
        success: false,
        message: 'Job order not found'
      })
    }

    // ============================================
    // CREATE PRODUCTION LOG
    // ============================================
    const productionLog = await prisma.productionLog.create({
      data: {
        jobOrderId,
        description: description.trim(),
        quantityCompleted: quantityCompleted ? parseFloat(quantityCompleted) : 0,
        issues: issues || [],
        notes: notes?.trim() || null,
        loggedById: req.user.id
      },
      include: {
        loggedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Production log added successfully',
      data: productionLog
    })

  } catch (error) {
    console.error('Error in addProductionLog:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to add production log',
      error: error.message
    })
  }
}

module.exports = {
  createJobOrder,
  getAllJobOrders,
  getJobOrderById,
  updateJobOrderStatus,
  addProductionLog
}
