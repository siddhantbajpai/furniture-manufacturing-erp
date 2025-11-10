const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const protect = async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Please login first'
      });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        isDeleted: true
      }
    });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token invalid'
      });
    }
    if (user.isDeleted) {
      return res.status(401).json({
        success: false,
        message: 'Account deactivated. Access denied'
      });
    }
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account inactive. Contact admin'
      });
    }    
    req.userId = user.id;
    req.user = user;
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again'
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. Please login again'
      });
    }
    console.error('Auth Middleware Error:', error);
    return res.status(401).json({
      success: false,
      message: 'Not authorized',
      error: error.message
    });
  }
};
const authorize = (...roles) => {
  
  return (req, res, next) => {    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        isDeleted: true
      }
    });
    if (user && !user.isDeleted && user.isActive) {
      req.userId = user.id;
      req.user = user;
    }
    next();
  } catch (error) {
    next();
  }
};
module.exports = {
  protect,
  authorize,
  optionalAuth
};