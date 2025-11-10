// ==================== IMPORTS ====================
const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

// Load environment variables
dotenv.config()

// Initialize Express app
const app = express()

// ==================== MIDDLEWARE ====================

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}))

// Body Parser
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Static files
app.use('/uploads', express.static('uploads'))

// Request logger (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`)
    next()
  })
}

// ==================== ROUTES ====================

// User routes
const userRoutes = require('./routes/user.routes')
app.use('/api/users', userRoutes)

// Client routes
const clientRoutes = require('./routes/client.routes')
app.use('/api/clients', clientRoutes)

// Material routes
const materialRoutes = require('./routes/material.routes')
app.use('/api/materials', materialRoutes)

// Order routes
const orderRoutes = require('./routes/order.routes')
app.use('/api/orders', orderRoutes)

// Job Order routes
const jobOrderRoutes = require('./routes/jobOrder.routes')
app.use('/api/job-orders', jobOrderRoutes)

// Quality & Dispatch routes
const qualityDispatchRoutes = require('./routes/qualityDispatch.routes')
app.use('/api/quality', qualityDispatchRoutes)

// Invoicing routes
const invoicingRoutes = require('./routes/invoicing.routes')
app.use('/api/invoices', invoicingRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Furniture ERP Backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  })
})

// ==================== ERROR HANDLERS ====================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    path: req.originalUrl
  })
})

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err)
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      error: err 
    })
  })
})

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📍 API: http://localhost:${PORT}/api`)
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
})

module.exports = app