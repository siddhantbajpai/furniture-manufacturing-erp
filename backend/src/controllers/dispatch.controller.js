// backend/src/controllers/dispatch.controller.js

const prisma = require('../config/database')

/**
 * Generate Dispatch Note Number
 * Format: DN-YYYYMMDD-XXXXX (e.g., DN-20241107-A1B2C)
 * @returns {string} - Unique dispatch note number
 */
function generateDispatchNoteNumber() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `DN-${dateStr}-${suffix}`
}

/**
 * Create Dispatch Record
 * WHY: Record shipment of completed items
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createDispatch = async (req, res) => {
  try {
    const {
      jobOrderId,        // Job Order ID (required)
      quantityDispatched,// Quantity dispatched (required)
      dispatchDate,      // Dispatch date (required)
      shippingMethod,    // Shipping method (required)
      trackingNumber,    // Tracking number (optional)
      destination,       // Destination address (required)
      notes              // Notes (optional)
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!jobOrderId || jobOrderId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Job Order ID is required'
      })
    }

    if (!quantityDispatched || quantityDispatched <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity dispatched must be greater than 0'
      })
    }

    if (!dispatchDate) {
      return res.status(400).json({
        success: false,
        message: 'Dispatch date is required'
      })
    }

    if (!shippingMethod || shippingMethod.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Shipping method is required'
      })
    }

    if (!destination || destination.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Destination address is required'
      })
    }

    // Verify job order exists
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
    // GENERATE UNIQUE DISPATCH NOTE NUMBER
    // ============================================
    let dispatchNoteNumber = generateDispatchNoteNumber()
    let existingDispatch = await prisma.dispatch.findUnique({
      where: { dispatchNoteNumber }
    })
    
    let retries = 0
    while (existingDispatch && retries < 5) {
      dispatchNoteNumber = generateDispatchNoteNumber()
      existingDispatch = await prisma.dispatch.findUnique({
        where: { dispatchNoteNumber }
      })
      retries++
    }

    if (existingDispatch) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique dispatch note number'
      })
    }

    // ============================================
    // CREATE DISPATCH
    // ============================================
    const dispatch = await prisma.dispatch.create({
      data: {
        dispatchNoteNumber,
        jobOrderId,
        quantityDispatched: parseFloat(quantityDispatched),
        dispatchDate: new Date(dispatchDate),
        shippingMethod: shippingMethod.trim(),
        trackingNumber: trackingNumber?.trim() || null,
        destination: destination.trim(),
        status: 'pending',
        notes: notes?.trim() || null,
        dispatchedById: req.user.id
      },
      include: {
        jobOrder: {
          select: { id: true, jobOrderNumber: true, orderId: true }
        },
        dispatchedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Dispatch record created successfully',
      data: dispatch
    })

  } catch (error) {
    console.error('Error in createDispatch:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create dispatch record',
      error: error.message
    })
  }
}

/**
 * Get All Dispatch Records
 * WHY: View all dispatch records with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllDispatch = async (req, res) => {
  try {
    const { search, status, jobOrderId } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {}

    if (search) {
      whereClause.OR = [
        { dispatchNoteNumber: { contains: search, mode: 'insensitive' } },
        { trackingNumber: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (status) {
      whereClause.status = status
    }

    if (jobOrderId) {
      whereClause.jobOrderId = jobOrderId
    }

    // ============================================
    // FETCH DISPATCH RECORDS
    // ============================================
    const dispatchRecords = await prisma.dispatch.findMany({
      where: whereClause,
      include: {
        jobOrder: {
          select: { id: true, jobOrderNumber: true }
        },
        dispatchedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const totalCount = await prisma.dispatch.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Dispatch records fetched successfully',
      data: dispatchRecords,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllDispatch:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dispatch records',
      error: error.message
    })
  }
}

/**
 * Update Dispatch Status
 * WHY: Track shipment status
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateDispatchStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status, remarks } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Dispatch ID is required'
      })
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      })
    }

    const validStatuses = ['pending', 'in_transit', 'delivered', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      })
    }

    const dispatch = await prisma.dispatch.findUnique({
      where: { id }
    })

    if (!dispatch) {
      return res.status(404).json({
        success: false,
        message: 'Dispatch record not found'
      })
    }

    // ============================================
    // UPDATE STATUS
    // ============================================
    const updatedDispatch = await prisma.dispatch.update({
      where: { id },
      data: {
        status,
        deliveredDate: status === 'delivered' ? new Date() : null
      },
      include: {
        jobOrder: {
          select: { id: true, jobOrderNumber: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Dispatch status updated successfully',
      data: updatedDispatch
    })

  } catch (error) {
    console.error('Error in updateDispatchStatus:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update dispatch status',
      error: error.message
    })
  }
}

module.exports = {
  createDispatch,
  getAllDispatch,
  updateDispatchStatus
}
