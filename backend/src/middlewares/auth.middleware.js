// Routes that don't require authentication
const publicRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/google',
  '/api/auth/github',
  '/api/auth/microsoft',
  '/api/auth/refresh',
  '/api/webhook/github',
  '/api/webhook/gitlab',
  '/api/webhook/jenkins',
  '/api/health',
  '/api/health/ready',
  '/api/health/live',
];

/**
 * Authentication Middleware
 */

const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');

const auth = async (req, res, next) => {
  try {
    // Check if route is public (no auth required)
    const isPublicRoute = publicRoutes.some(route => 
      req.path.startsWith(route) || req.path === route
    );
    
    if (isPublicRoute) {
      return next();
    }
    
    // Get token from header
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return next(new AppError('No authentication token provided', 401));
    }
    
    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Add user to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired', 401));
    }
    next(error);
  }
};

module.exports = auth;
