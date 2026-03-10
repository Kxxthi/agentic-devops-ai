/**
 * Error Handling Middleware
 */

const AppError = require('../utils/AppError');

/**
 * Not Found Handler - 404
 */
const notFoundHandler = (req, res, next) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error for development
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      error: err,
      stack: err.stack
    });
    return;
  }

  // Production error response
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message
    });
    return;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    res.status(400).json({
      success: false,
      status: 'error',
      message: 'Validation Error',
      errors: messages
    });
    return;
  }

  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    res.status(400).json({
      success: false,
      status: 'error',
      message: `Duplicate field value: ${field}. Please use another value.`
    });
    return;
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err.name === 'CastError') {
    res.status(400).json({
      success: false,
      status: 'error',
      message: 'Invalid ID format'
    });
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      status: 'error',
      message: 'Invalid token. Please log in again.'
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      status: 'error',
      message: 'Your token has expired. Please log in again.'
    });
    return;
  }

  // Default error
  console.error('ERROR 💥:', err);
  res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong!'
  });
};

module.exports = {
  notFoundHandler,
  errorHandler
};
