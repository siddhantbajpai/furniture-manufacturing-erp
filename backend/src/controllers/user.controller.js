// ==================== USER CONTROLLER ====================
// Authentication & User Management

const prisma = require('../config/database')
const { hashPassword, comparePassword, generateToken } = require('../utils/auth')
const { validateEmail, validatePhone, cleanPhone, sanitizeString, validateRequiredFields } = require('../utils/validators')

// ==================== REGISTER NEW USER ====================
const register = async (req, res) => {
  try {
    // Step 1: Extract data from request body
    const { name, email, password, phone, role } = req.body
    
    // Step 2: Check if admin already exists (registration disabled)
    const adminExists = await prisma.user.findFirst({
      where: { role: 'admin', isDeleted: false }
    })
    
    if (adminExists) {
      return res.status(403).json({
        success: false,
        message: 'Registration is disabled. Please contact administrator for access.'
      })
    }
    
    // Step 3: Validate required fields
    const validation = validateRequiredFields(req.body, ['name', 'email', 'password'])
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields: validation.missing
      })
    }
    
    // Step 4: Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format. Must be like: user@example.com'
      })
    }
    
    // Step 5: Validate phone if provided
    if (phone && !validatePhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number. Must be 10 digits.'
      })
    }
    
    // Step 6: Password strength check
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      })
    }
    
    // Step 7: Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    })
    
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      })
    }
    
    // Step 8: Hash password (security)
    const hashedPassword = await hashPassword(password)
    
    // Step 9: Create first user as admin
    const newUser = await prisma.user.create({
      data: {
        name: sanitizeString(name),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        phone: phone ? cleanPhone(phone) : null,
        role: 'admin',  // First user is always admin
        isActive: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    })
    
    // Step 10: Generate JWT token
    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role
    })
    
    // Step 11: Success response
    res.status(201).json({
      success: true,
      message: 'Admin user registered successfully',
      data: {
        user: newUser,
        token
      }
    })
    
  } catch (error) {
    console.error('Error in register:', error)
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    })
  }
}

// ==================== LOGIN USER ====================
const login = async (req, res) => {
  try {
    // Step 1: Extract credentials
    const { email, password } = req.body
    
    // Step 2: Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      })
    }
    
    // Step 3: Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    })
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }
    
    // Step 4: Check if user is active
    if (user.isDeleted || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive. Contact administrator.'
      })
    }
    
    // Step 5: Compare password
    const isPasswordValid = await comparePassword(password, user.password)
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }
    
    // Step 6: Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role
    })
    
    // Step 7: Success response (WITHOUT password)
    const { password: _, ...userWithoutPassword } = user
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role
        },
        token
      }
    })
    
  } catch (error) {
    console.error('Error in login:', error)
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    })
  }
}

// ==================== GET CURRENT USER ====================
const getCurrentUser = async (req, res) => {
  try {
    // req.user already set by auth middleware
    res.status(200).json({
      success: true,
      data: req.user
    })
  } catch (error) {
    console.error('Error in getCurrentUser:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get user data',
      error: error.message
    })
  }
}

// ==================== GET ALL USERS (ADMIN ONLY) ====================
const getAllUsers = async (req, res) => {
  try {
    const { role, search, isActive } = req.query
    
    // Build WHERE clause
    const whereClause = {
      isDeleted: false  // Don't show deleted users
    }
    
    if (role) {
      whereClause.role = role
    }
    
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true'
    }
    
    // Fetch users
    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        // Count relations
        _count: {
          select: {
            createdClients: true,
            createdOrders: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: users,
      total: users.length
    })
    
  } catch (error) {
    console.error('Error in getAllUsers:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    })
  }
}

// ==================== UPDATE USER ====================
const updateUser = async (req, res) => {
  try {
    const { id } = req.params
    const { name, phone, role, isActive } = req.body
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    })
    
    if (!existingUser || existingUser.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }
    
    // Build update data
    const updateData = {}
    
    if (name) updateData.name = sanitizeString(name)
    if (phone) {
      if (!validatePhone(phone)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid phone number'
        })
      }
      updateData.phone = cleanPhone(phone)
    }
    if (role) updateData.role = role
    if (isActive !== undefined) updateData.isActive = isActive
    
    // Update user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        updatedAt: true
      }
    })
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    })
    
  } catch (error) {
    console.error('Error in updateUser:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    })
  }
}

// ==================== CREATE USER (ADMIN ONLY) ====================
const createUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body
    
    // Validate required fields
    const validation = validateRequiredFields(req.body, ['name', 'email', 'password', 'role'])
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
        missingFields: validation.missing
      })
    }
    
    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format'
      })
    }
    
    // Validate phone if provided
    if (phone && !validatePhone(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number'
      })
    }
    
    // Password strength check
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      })
    }
    
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    })
    
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      })
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password)
    
    // Create user
    const newUser = await prisma.user.create({
      data: {
        name: sanitizeString(name),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        phone: phone ? cleanPhone(phone) : null,
        role: role,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    })
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: newUser
    })
    
  } catch (error) {
    console.error('Error in createUser:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: error.message
    })
  }
}

// ==================== SOFT DELETE USER ====================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    })
    
    if (!existingUser || existingUser.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }
    
    // Soft delete (set flags, don't actually delete)
    await prisma.user.update({
      where: { id },
      data: {
        isDeleted: true,
        isActive: false,
        deletedAt: new Date()
      }
    })
    
    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    })
    
  } catch (error) {
    console.error('Error in deleteUser:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    })
  }
}

// ==================== EXPORT ====================
module.exports = {
  register,
  login,
  getCurrentUser,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser
}