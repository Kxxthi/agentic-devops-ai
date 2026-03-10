/**
 * Validation Middleware
 */

const { body, query, param, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const messages = errors.array().map(err => err.msg).join(', ');
    return next(new AppError(messages, 400));
  }
  
  next();
};

// Validation rules
const rules = {
  analyze: [
    body('logs').optional().isString(),
    body('context').optional().isObject(),
    body('serviceName').optional().isString(),
  ],
  
  chat: [
    body('message').isString().notEmpty().withMessage('Message is required'),
    body('sessionId').optional().isString(),
  ],
  
  history: [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('type').optional().isString(),
  ],
  
  automationCreate: [
    body('name').isString().notEmpty().withMessage('Name is required'),
    body('trigger').isObject().withMessage('Trigger is required'),
    body('action').isObject().withMessage('Action is required'),
  ],
  
  pipeline: [
    body('name').isString().notEmpty().withMessage('Name is required'),
    body('repository').isString().notEmpty().withMessage('Repository is required'),
    body('branch').optional().isString(),
  ],
  
  auth: [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
};

module.exports = {
  validate,
  rules,
  body,
  query,
  param,
};
