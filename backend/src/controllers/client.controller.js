const prisma = require('../config/database')
const { validateEmail, validatePhone, validateGST, validatePAN, validatePincode } = require('../utils/validators')

/**
 * Generate unique client code
 * Format: CLI-YYYYMMDD-XXXXX (e.g., CLI-20241107-A1B2C)
 * WHY: Timestamp-based + random suffix ensures uniqueness and readability
 * @returns {string} - Unique client code
 */
function generateClientCode() {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  
  // Generate random suffix (5 characters: letters + numbers)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let suffix = ''
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return `CLI-${dateStr}-${suffix}`
}

const createClient = async (req, res) => {
  try {
    const { 
      name,         // Client name (required)
      companyName,  // Company name (optional)
      email,        // Email (optional)
      phone,        // Phone number (required)
      alternatePhone, // Alternate phone (optional)
      address,      // Address (optional)
      city,         // City (optional)
      state,        // State (optional)
      pincode,      // Pincode (optional)
      gstNumber,    // GST number (optional)
      panNumber,    // PAN number (optional)
      notes         // Notes (optional)
    } = req.body

    // ============================================
    // VALIDATION
    // ============================================
    // WHY: Validate all inputs before database operation
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'Client name is required' 
      })
    }

    if (!phone || phone.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number is required' 
      })
    }

    // Validate phone using utility function
    if (!validatePhone(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number must be 10 digits' 
      })
    }

    // Validate email if provided
    if (email && !validateEmail(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email format' 
      })
    }

    // Validate alternate phone if provided
    if (alternatePhone && !validatePhone(alternatePhone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Alternate phone number must be 10 digits' 
      })
    }

    // Validate pincode if provided
    if (pincode && !validatePincode(pincode)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Pincode must be 6 digits' 
      })
    }

    // Validate GST if provided
    if (gstNumber && !validateGST(gstNumber)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid GST number format' 
      })
    }

    // Validate PAN if provided
    if (panNumber && !validatePAN(panNumber)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid PAN number format' 
      })
    }

    // ============================================
    // GENERATE UNIQUE CLIENT CODE
    // ============================================
    let clientCode = generateClientCode()
    let existingClient = await prisma.client.findUnique({
      where: { clientCode: clientCode }
    })
    
    // Retry if code already exists (very rare)
    let retries = 0
    while (existingClient && retries < 5) {
      clientCode = generateClientCode()
      existingClient = await prisma.client.findUnique({
        where: { clientCode: clientCode }
      })
      retries++
    }

    if (existingClient) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate unique client code'
      })
    }

    // ============================================
    // CREATE CLIENT
    // ============================================
    // WHY: Add createdById to track who created this client
    const newClient = await prisma.client.create({
      data: { 
        clientCode,  
        name: name.trim(),         
        companyName: companyName?.trim() || null, 
        email: email?.trim() || null,
        phone: phone.replace(/\D/g, ''),
        alternatePhone: alternatePhone ? alternatePhone.replace(/\D/g, '') : null,
        address: address?.trim() || null,
        city: city?.trim() || null,
        state: state?.trim() || null,
        pincode: pincode?.trim() || null,
        gstNumber: gstNumber?.trim() || null,
        panNumber: panNumber?.trim() || null,
        notes: notes?.trim() || null,
        createdById: req.user.id  // ✅ Track who created this client
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: newClient
    })

  } catch (error) {
    console.error('Error in createClient:', error)
    
    res.status(500).json({
      success: false,
      message: 'Failed to create client',
      error: error.message
    })
  }
}

const getAllClients = async (req, res) => {
  try {
    const { search, city, isActive } = req.query

    // ============================================
    // BUILD WHERE CLAUSE
    // ============================================
    const whereClause = {
      isDeleted: false  // ✅ Exclude soft-deleted clients
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { companyName: { contains: search, mode: 'insensitive' } },
        { clientCode: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }

    if (city) {
      whereClause.city = city
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true'
    }

    // ============================================
    // FETCH CLIENTS WITH PAGINATION
    // ============================================
    const clients = await prisma.client.findMany({
      where: whereClause,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: { orders: true } 
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const totalCount = await prisma.client.count({
      where: whereClause
    })

    res.status(200).json({
      success: true,
      message: 'Clients fetched successfully',
      data: clients,
      total: totalCount
    })

  } catch (error) {
    console.error('Error in getAllClients:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clients',
      error: error.message
    })
  }
}

const getClientById = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    // WHY: UUID format validation
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,                    
        message: 'Client ID is required'
      })
    }

    // ============================================
    // FETCH CLIENT WITH RELATED DATA
    // ============================================
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        orders: {
          where: { isDeleted: false },  // ✅ Exclude soft-deleted orders
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            itemName: true,
            quantity: true,
            status: true,
            totalCost: true,
            orderDate: true
          }
        },
        _count: {
          select: { orders: true }
        }
      }
    })

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    // ✅ Don't return soft-deleted clients
    if (client.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Client details fetched successfully',
      data: client
    })

  } catch (error) {
    console.error('Error in getClientById:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch client details',
      error: error.message
    })
  }
}

const updateClient = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Client ID is required'
      })
    }

    const existingClient = await prisma.client.findUnique({
      where: { id }
    })

    if (!existingClient) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    // Don't allow updating soft-deleted clients
    if (existingClient.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    const {
      name,
      companyName,
      email,
      phone,
      alternatePhone,
      address,
      city,
      state,
      pincode,
      gstNumber,
      panNumber,
      notes,
      isActive
    } = req.body

    // ============================================
    // BUILD UPDATE DATA
    // ============================================
    const updateData = {}

    if (name) updateData.name = name.trim()
    if (companyName !== undefined) updateData.companyName = companyName?.trim() || null
    
    if (email !== undefined) {
      if (email && !validateEmail(email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        })
      }
      updateData.email = email?.trim() || null
    }

    if (phone) {
      if (!validatePhone(phone)) {
        return res.status(400).json({
          success: false,
          message: 'Phone number must be 10 digits'
        })
      }
      updateData.phone = phone.replace(/\D/g, '')
    }

    if (alternatePhone !== undefined) {
      if (alternatePhone && !validatePhone(alternatePhone)) {
        return res.status(400).json({
          success: false,
          message: 'Alternate phone number must be 10 digits'
        })
      }
      updateData.alternatePhone = alternatePhone ? alternatePhone.replace(/\D/g, '') : null
    }

    if (address !== undefined) updateData.address = address?.trim() || null
    if (city !== undefined) updateData.city = city?.trim() || null
    if (state !== undefined) updateData.state = state?.trim() || null
    
    if (pincode !== undefined) {
      if (pincode && !validatePincode(pincode)) {
        return res.status(400).json({
          success: false,
          message: 'Pincode must be 6 digits'
        })
      }
      updateData.pincode = pincode?.trim() || null
    }

    if (gstNumber !== undefined) {
      if (gstNumber && !validateGST(gstNumber)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid GST number format'
        })
      }
      updateData.gstNumber = gstNumber?.trim() || null
    }

    if (panNumber !== undefined) {
      if (panNumber && !validatePAN(panNumber)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid PAN number format'
        })
      }
      updateData.panNumber = panNumber?.trim() || null
    }

    if (notes !== undefined) updateData.notes = notes?.trim() || null
    if (isActive !== undefined) updateData.isActive = isActive

    // ============================================
    // UPDATE CLIENT
    // ============================================
    const updatedClient = await prisma.client.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    res.status(200).json({
      success: true,
      message: 'Client updated successfully',
      data: updatedClient
    })

  } catch (error) {
    console.error('Error in updateClient:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update client',
      error: error.message
    })
  }
}

const deleteClient = async (req, res) => {
  try {
    const { id } = req.params

    // ============================================
    // VALIDATION
    // ============================================
    if (!id || id.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Client ID is required'
      })
    }

    const existingClient = await prisma.client.findUnique({
      where: { id },
      include: {
        _count: {
          select: { orders: true }
        }
      }
    })

    if (!existingClient) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    // ✅ Don't allow deleting soft-deleted clients
    if (existingClient.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      })
    }

    // ============================================
    // SOFT DELETE
    // ============================================
    // WHY: Soft delete preserves data and audit trail
    // If client has orders, we still soft-delete (don't hard delete)
    const deletedClient = await prisma.client.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date()
      }
    })

    res.status(200).json({
      success: true,
      message: 'Client deleted successfully',
      data: deletedClient
    })

  } catch (error) {
    console.error('Error in deleteClient:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete client',
      error: error.message
    })
  }
}

module.exports = {
  createClient,
  getAllClients,
  getClientById,
  updateClient,
  deleteClient
}