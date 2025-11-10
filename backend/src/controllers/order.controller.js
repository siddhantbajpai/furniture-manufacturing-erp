// backend/src/controllers/order.controller.js

const prisma = require('../config/database')

/**
 * Generate Order Number
 * Format: ORD-YYYYMMDD-XXXXX (e.g., ORD-20241107-A1B2C)
 * WHY: Timestamp-based + random suffix ensures uniqueness and readability
 * @returns {string} - Unique order number
 */
function generateOrderNumber() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  // Generate random suffix (5 characters: letters + numbers)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `ORD-${dateStr}-${suffix}`
}

/**
 * Create Order
 * WHY: Create new order for client
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createOrder = async (req, res) => {
  try {
    const {
      clientId,           // Client ID (required)
      itemName,           // Item name (required)
      itemCategory,       // Item category (optional)
      quantity,           // Quantity (required)
      designImages,       // Design images URLs (optional)
      specifications,     // Specifications (JSON, optional)
      priority,           // Priority (optional)
      notes,              // Notes (optional)
      expectedDelivery    // Expected delivery date (optional)
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!clientId || clientId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Client ID is required'
      })
    }

    if (!itemName || itemName.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Item name is required'
      })
    }

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      })
    }

    // Verify client exists
    const client = await prisma.client.findUnique({
      where: { id: clientId }
    })

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    // ============================================
    // GENERATE UNIQUE ORDER NUMBER
    // ============================================
    let orderNumber = generateOrderNumber()
    let existingOrder = await prisma.order.findUnique({
      where: { orderNumber }
    })
    
    let retries = 0
    while (existingOrder && retries < 5) {
      orderNumber = generateOrderNumber()
      existingOrder = await prisma.order.findUnique({
        where: { orderNumber }
      })
      retries++
    }

    if (existingOrder) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique order number'
      })
    }

    // ============================================
    // CREATE ORDER
    // ============================================
    const newOrder = await prisma.order.create({
      data: {
        orderNumber,
        clientId,
        itemName: itemName.trim(),
        itemCategory: itemCategory?.trim() || null,
        quantity: parseInt(quantity),
        designImages: designImages || [],
        specifications: specifications || null,
        status: 'draft',
        priority: priority || 'normal',
        notes: notes?.trim() || null,
        expectedDelivery: expectedDelivery ? new Date(expectedDelivery) : null,
        createdById: req.user.id  // ✅ Track who created this order
      },
      include: {
        client: {
          select: { id: true, name: true, email: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: newOrder
    })

  } catch (error) {
    console.error('Error in createOrder:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    })
  }
}

/**
 * Get All Orders
 * WHY: Display all orders with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllOrders = async (req, res) => {
  try {
    const { search, clientId, status, priority, isActive } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {
      isDeleted: false  // ✅ Exclude soft-deleted orders
    }

    if (search) {
      whereClause.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { itemName: { contains: search, mode: 'insensitive' } },
        { client: { name: { contains: search, mode: 'insensitive' } } }
      ]
    }

    if (clientId) {
      whereClause.clientId = clientId
    }

    if (status) {
      whereClause.status = status
    }

    if (priority) {
      whereClause.priority = priority
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true'
    }

    // ============================================
    // FETCH ORDERS
    // ============================================
    const orders = await prisma.order.findMany({
      where: whereClause,
      include: {
        client: {
          select: { id: true, name: true, email: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: { bomItems: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const totalCount = await prisma.order.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Orders fetched successfully',
      data: orders,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllOrders:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    })
  }
}

/**
 * Get Order by ID
 * WHY: Fetch single order with all details
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      })
    }

    // ============================================
    // FETCH ORDER
    // ============================================
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        client: true,
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        designApprovedBy: {
          select: { id: true, name: true, email: true }
        },
        costingApprovedBy: {
          select: { id: true, name: true, email: true }
        },
        bomItems: {
          include: {
            material: {
              select: { id: true, materialCode: true, name: true, unit: true, pricePerUnit: true }
            }
          }
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ✅ Don't return soft-deleted orders
    if (order.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Order details fetched successfully',
      data: order
    })

  } catch (error) {
    console.error('Error in getOrderById:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order details',
      error: error.message
    })
  }
}

/**
 * Update Order
 * WHY: Modify order information
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateOrder = async (req, res) => {
  try {
    const { id } = req.params
    const {
      itemName,
      itemCategory,
      quantity,
      designImages,
      specifications,
      priority,
      notes,
      expectedDelivery,
      isActive
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      })
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id }
    })

    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ✅ Don't allow updating soft-deleted orders
    if (existingOrder.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ============================================
    // BUILD UPDATE DATA
    // ============================================
    const updateData = {}

    if (itemName) updateData.itemName = itemName.trim()
    if (itemCategory !== undefined) updateData.itemCategory = itemCategory?.trim() || null
    if (quantity) {
      if (quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Quantity must be greater than 0'
        })
      }
      updateData.quantity = parseInt(quantity)
    }
    if (designImages !== undefined) updateData.designImages = designImages
    if (specifications !== undefined) updateData.specifications = specifications
    if (priority) updateData.priority = priority
    if (notes !== undefined) updateData.notes = notes?.trim() || null
    if (expectedDelivery !== undefined) updateData.expectedDelivery = expectedDelivery ? new Date(expectedDelivery) : null
    if (isActive !== undefined) updateData.isActive = isActive

    // ============================================
    // UPDATE ORDER
    // ============================================
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        client: {
          select: { id: true, name: true, email: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: updatedOrder
    })

  } catch (error) {
    console.error('Error in updateOrder:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update order',
      error: error.message
    })
  }
}

/**
 * Update Order Status
 * WHY: Change order status and track history
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status, remarks } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      })
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      })
    }

    const validStatuses = ['draft', 'design_pending', 'design_approved', 'costing_pending', 'costing_approved', 'production', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      })
    }

    const order = await prisma.order.findUnique({
      where: { id }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ============================================
    // UPDATE STATUS & CREATE HISTORY
    // ============================================
    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status,
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: status,
            remarks: remarks?.trim() || null,
            changedBy: req.user.id
          }
        }
      },
      include: {
        client: {
          select: { id: true, name: true, email: true }
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: updatedOrder
    })

  } catch (error) {
    console.error('Error in updateOrderStatus:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: error.message
    })
  }
}

/**
 * Delete Order (Soft Delete)
 * WHY: Remove order from active list
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      })
    }

    const order = await prisma.order.findUnique({
      where: { id }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ✅ Don't allow deleting soft-deleted orders
    if (order.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ============================================
    // SOFT DELETE
    // ============================================
    const deletedOrder = await prisma.order.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date()
      }
    })

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
      data: deletedOrder
    })

  } catch (error) {
    console.error('Error in deleteOrder:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete order',
      error: error.message
    })
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  updateOrderStatus,
  deleteOrder
}
