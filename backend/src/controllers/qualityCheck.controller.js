// backend/src/controllers/qualityCheck.controller.js

const prisma = require('../config/database')

/**
 * Create Quality Check Record
 * WHY: Record quality inspection results
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const createQualityCheck = async (req, res) => {
  try {
    const {
      jobOrderId,        // Job Order ID (required)
      quantityInspected, // Quantity inspected (required)
      quantityPassed,    // Quantity passed (required)
      defects,           // Defects found (optional)
      remarks,           // Remarks (optional)
      status             // Status: pass/fail (required)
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

    if (!quantityInspected || quantityInspected <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity inspected must be greater than 0'
      })
    }

    if (quantityPassed === undefined || quantityPassed < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity passed is required and must be non-negative'
      })
    }

    if (quantityPassed > quantityInspected) {
      return res.status(400).json({
        success: false,
        message: 'Quantity passed cannot exceed quantity inspected'
      })
    }

    if (!status || !['pass', 'fail'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "pass" or "fail"'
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
    // CREATE QUALITY CHECK
    // ============================================
    const qualityCheck = await prisma.qualityCheck.create({
      data: {
        jobOrderId,
        quantityInspected: parseFloat(quantityInspected),
        quantityPassed: parseFloat(quantityPassed),
        quantityFailed: parseFloat(quantityInspected) - parseFloat(quantityPassed),
        defects: defects || [],
        remarks: remarks?.trim() || null,
        status,
        inspectedById: req.user.id
      },
      include: {
        jobOrder: {
          select: { id: true, jobOrderNumber: true, orderId: true }
        },
        inspectedBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Quality check recorded successfully',
      data: qualityCheck
    })

  } catch (error) {
    console.error('Error in createQualityCheck:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create quality check',
      error: error.message
    })
  }
}

/**
 * Get Quality Checks for Job Order
 * WHY: View all quality checks for a job order
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getJobOrderQualityChecks = async (req, res) => {
  try {
    const { jobOrderId } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!jobOrderId || jobOrderId.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Job Order ID is required'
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
    // FETCH QUALITY CHECKS
    // ============================================
    const qualityChecks = await prisma.qualityCheck.findMany({
      where: { jobOrderId },
      include: {
        inspectedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Calculate summary
    const totalInspected = qualityChecks.reduce((sum, qc) => sum + qc.quantityInspected, 0)
    const totalPassed = qualityChecks.reduce((sum, qc) => sum + qc.quantityPassed, 0)
    const totalFailed = qualityChecks.reduce((sum, qc) => sum + qc.quantityFailed, 0)
    const passRate = totalInspected > 0 ? ((totalPassed / totalInspected) * 100).toFixed(2) : 0

    res.status(200).json({
      success: true,
      message: 'Quality checks fetched successfully',
      data: {
        jobOrderId,
        checks: qualityChecks,
        summary: {
          totalChecks: qualityChecks.length,
          totalInspected,
          totalPassed,
          totalFailed,
          passRate: `${passRate}%`
        }
      }
    })

  } catch (error) {
    console.error('Error in getJobOrderQualityChecks:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quality checks',
      error: error.message
    })
  }
}

/**
 * Get All Quality Checks
 * WHY: View all quality checks with search and filter
 * @param {object} req - Express request
 * @param {object} res - Express response
 */
const getAllQualityChecks = async (req, res) => {
  try {
    const { status, jobOrderId } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {}

    if (status) {
      whereClause.status = status
    }

    if (jobOrderId) {
      whereClause.jobOrderId = jobOrderId
    }

    // ============================================
    // FETCH QUALITY CHECKS
    // ============================================
    const qualityChecks = await prisma.qualityCheck.findMany({
      where: whereClause,
      include: {
        jobOrder: {
          select: { id: true, jobOrderNumber: true }
        },
        inspectedBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const totalCount = await prisma.qualityCheck.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Quality checks fetched successfully',
      data: qualityChecks,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllQualityChecks:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quality checks',
      error: error.message
    })
  }
}

module.exports = {
  createQualityCheck,
  getJobOrderQualityChecks,
  getAllQualityChecks
}
