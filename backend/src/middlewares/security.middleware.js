/**
 * Security Middleware
 */

const helmet = require('helmet');
const cors = require('cors');

const securityMiddleware = (req, res, next) => {
  // Additional security headers can be added here
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
};

const corsMiddleware = cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,
});

const requestSizeLimiter = (req, res, next) => {
  next();
};

module.exports = {
  securityMiddleware,
  corsMiddleware,
  requestSizeLimiter,
};
