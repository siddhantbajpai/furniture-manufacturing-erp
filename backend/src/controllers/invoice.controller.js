// backend/src/controllers/invoice.controller.js

const prisma = require('../config/database')

/**
 * Generate Invoice Number
 * Format: INV-YYYYMMDD-XXXXX (e.g., INV-20241107-A1B2C)
 * @returns {string} - Unique invoice number
 */
function generateInvoiceNumber() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `INV-${dateStr}-${suffix}`
}

/**
 * Create Invoice
 * WHY: Generate invoice for completed order
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createInvoice = async (req, res) => {
  try {
    const {
      orderId,           // Order ID (required)
      subtotal,          // Subtotal (required)
      taxRate,           // Tax rate percentage (optional)
      shippingCost,      // Shipping cost (optional)
      discountAmount,    // Discount amount (optional)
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

    if (!subtotal || subtotal < 0) {
      return res.status(400).json({
        success: false,
        message: 'Subtotal is required and must be non-negative'
      })
    }

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { client: true }
    })

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    // ============================================
    // CALCULATE TOTALS
    // ============================================
    const tax = (subtotal * (taxRate || 0)) / 100
    const total = subtotal + tax + (shippingCost || 0) - (discountAmount || 0)

    // ============================================
    // GENERATE UNIQUE INVOICE NUMBER
    // ============================================
    let invoiceNumber = generateInvoiceNumber()
    let existingInvoice = await prisma.invoice.findUnique({
      where: { invoiceNumber }
    })
    
    let retries = 0
    while (existingInvoice && retries < 5) {
      invoiceNumber = generateInvoiceNumber()
      existingInvoice = await prisma.invoice.findUnique({
        where: { invoiceNumber }
      })
      retries++
    }

    if (existingInvoice) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique invoice number'
      })
    }

    // ============================================
    // CREATE INVOICE
    // ============================================
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        orderId,
        subtotal: parseFloat(subtotal),
        taxRate: taxRate || 0,
        taxAmount: tax,
        shippingCost: shippingCost ? parseFloat(shippingCost) : 0,
        discountAmount: discountAmount ? parseFloat(discountAmount) : 0,
        totalAmount: total,
        status: 'pending',
        notes: notes?.trim() || null,
        invoiceDate: new Date(),
        issuedById: req.user.id
      },
      include: {
        order: {
          select: { id: true, orderNumber: true, itemName: true }
        },
        issuedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice
    })

  } catch (error) {
    console.error('Error in createInvoice:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create invoice',
      error: error.message
    })
  }
}

/**
 * Get All Invoices
 * WHY: View all invoices with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllInvoices = async (req, res) => {
  try {
    const { search, status, orderId } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {}

    if (search) {
      whereClause.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { order: { orderNumber: { contains: search, mode: 'insensitive' } } }
      ]
    }

    if (status) {
      whereClause.status = status
    }

    if (orderId) {
      whereClause.orderId = orderId
    }

    // ============================================
    // FETCH INVOICES
    // ============================================
    const invoices = await prisma.invoice.findMany({
      where: whereClause,
      include: {
        order: {
          select: { id: true, orderNumber: true, itemName: true }
        },
        issuedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const totalCount = await prisma.invoice.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Invoices fetched successfully',
      data: invoices,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllInvoices:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoices',
      error: error.message
    })
  }
}

/**
 * Get Invoice by ID
 * WHY: Fetch single invoice with all details
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params

    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Invoice ID is required'
      })
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        order: true,
        issuedBy: {
          select: { id: true, name: true, email: true }
        },
        payments: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Invoice details fetched successfully',
      data: invoice
    })

  } catch (error) {
    console.error('Error in getInvoiceById:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoice details',
      error: error.message
    })
  }
}

/**
 * Update Invoice Status
 * WHY: Change invoice status
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const updateInvoiceStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Invoice ID is required'
      })
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      })
    }

    const validStatuses = ['pending', 'sent', 'paid', 'overdue', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      })
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id }
    })

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      })
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        status,
        paidDate: status === 'paid' ? new Date() : null
      },
      include: {
        order: {
          select: { id: true, orderNumber: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Invoice status updated successfully',
      data: updatedInvoice
    })

  } catch (error) {
    console.error('Error in updateInvoiceStatus:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update invoice status',
      error: error.message
    })
  }
}

module.exports = {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoiceStatus
}
