// backend/src/controllers/payment.controller.js

const prisma = require('../config/database')

/**
 * Generate Payment Reference
 * Format: PAY-YYYYMMDD-XXXXX (e.g., PAY-20241107-A1B2C)
 * @returns {string} - Unique payment reference
 */
function generatePaymentReference() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `PAY-${dateStr}-${suffix}`
}

/**
 * Record Payment
 * WHY: Track payment received for invoice
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const recordPayment = async (req, res) => {
  try {
    const {
      invoiceId,        // Invoice ID (required)
      amount,           // Payment amount (required)
      paymentMethod,    // Payment method (required)
      transactionId,    // Transaction ID (optional)
      notes             // Notes (optional)
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    if (!invoiceId || invoiceId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Invoice ID is required'
      })
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount must be greater than 0'
      })
    }

    if (!paymentMethod || paymentMethod.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Payment method is required'
      })
    }

    // Verify invoice exists
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId }
    })

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      })
    }

    // Check if payment exceeds invoice amount
    const totalPaid = await prisma.payment.aggregate({
      where: { invoiceId },
      _sum: { amount: true }
    })

    const alreadyPaid = totalPaid._sum.amount || 0
    if (alreadyPaid + amount > invoice.totalAmount) {
      return res.status(400).json({
        success: false,
        message: `Payment amount exceeds invoice balance. Remaining: ${invoice.totalAmount - alreadyPaid}`
      })
    }

    // ============================================
    // CREATE PAYMENT
    // ============================================
    const payment = await prisma.payment.create({
      data: {
        paymentReference: generatePaymentReference(),
        invoiceId,
        amount: parseFloat(amount),
        paymentMethod: paymentMethod.trim(),
        transactionId: transactionId?.trim() || null,
        notes: notes?.trim() || null,
        paymentDate: new Date(),
        recordedById: req.user.id
      },
      include: {
        invoice: {
          select: { id: true, invoiceNumber: true, totalAmount: true }
        },
        recordedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    // Update invoice status if fully paid
    const newTotal = alreadyPaid + amount
    if (newTotal >= invoice.totalAmount) {
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: 'paid' }
      })
    }

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: payment
    })

  } catch (error) {
    console.error('Error in recordPayment:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to record payment',
      error: error.message
    })
  }
}

/**
 * Get Payments for Invoice
 * WHY: View all payments for an invoice
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getInvoicePayments = async (req, res) => {
  try {
    const { invoiceId } = req.params

    if (!invoiceId || invoiceId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Invoice ID is required'
      })
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId }
    })

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      })
    }

    const payments = await prisma.payment.findMany({
      where: { invoiceId },
      include: {
        recordedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { paymentDate: 'desc' }
    })

    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
    const balance = invoice.totalAmount - totalPaid

    res.status(200).json({
      success: true,
      message: 'Payments fetched successfully',
      data: {
        invoiceId,
        payments,
        summary: {
          invoiceAmount: invoice.totalAmount,
          totalPaid,
          balance,
          paymentCount: payments.length
        }
      }
    })

  } catch (error) {
    console.error('Error in getInvoicePayments:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message
    })
  }
}

/**
 * Get All Payments
 * WHY: View all payments with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllPayments = async (req, res) => {
  try {
    const { search, invoiceId } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {}

    if (search) {
      whereClause.OR = [
        { paymentReference: { contains: search, mode: 'insensitive' } },
        { transactionId: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (invoiceId) {
      whereClause.invoiceId = invoiceId
    }

    // ============================================
    // FETCH PAYMENTS
    // ============================================
    const payments = await prisma.payment.findMany({
      where: whereClause,
      include: {
        invoice: {
          select: { id: true, invoiceNumber: true }
        },
        recordedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { paymentDate: 'desc' }
    })

    const totalCount = await prisma.payment.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Payments fetched successfully',
      data: payments,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllPayments:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message
    })
  }
}

module.exports = {
  recordPayment,
  getInvoicePayments,
  getAllPayments
}
