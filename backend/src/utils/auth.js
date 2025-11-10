const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10)
  const hashed = await bcrypt.hash(password, salt)
  return hashed
}

async function comparePassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword)
}

function generateToken(payload) {
  // Ensure userId is set for middleware compatibility
  const tokenPayload = {
    userId: payload.id || payload.userId,
    id: payload.id || payload.userId,
    email: payload.email,
    role: payload.role
  }
  return jwt.sign(
    tokenPayload,
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  )
}

function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    return null
  }
}

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken
}