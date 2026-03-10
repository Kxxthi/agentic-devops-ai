/**
 * Authentication Routes
 * Now with password hashing and MongoDB integration
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { body } = require('express-validator');
const { validate } = require('../middlewares/validation.middleware');
const auth = require('../middlewares/auth.middleware');
const { generateTokens } = require('../auth/jwt.auth');

// User Schema for MongoDB
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Get User model (lazy load)
const getUserModel = () => {
  if (mongoose.connection.readyState !== 1) return null;
  return mongoose.models.User || mongoose.model('User', userSchema);
};

/**
 * POST /api/auth/register
 * Register a new user with hashed password
 */
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').trim().notEmpty()
], validate, async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const User = getUserModel();
    
    if (User) {
      // Use MongoDB if connected
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists'
        });
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      const user = await User.create({
        email,
        password: hashedPassword,
        name
      });
      
      const tokens = generateTokens({
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role
      });
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: { id: user._id, email: user.email, name: user.name, role: user.role },
          ...tokens
        }
      });
    } else {
      // Fallback to memory storage
      return res.status(503).json({
        success: false,
        message: 'Database not available. Please try again later.'
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Login user with password verification
 */
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], validate, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const User = getUserModel();
    
    if (User) {
      // Use MongoDB
      const user = await User.findOne({ email, isActive: true });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
      // Verify password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
      // Update last login
      user.lastLogin = new Date();
      await user.save();
      
      const tokens = generateTokens({
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role
      });
      
      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: { id: user._id, email: user.email, name: user.name, role: user.role },
          ...tokens
        }
      });
    } else {
      // Database not available
      return res.status(503).json({
        success: false,
        message: 'Database not available. Please try again later.'
      });
    }
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token required'
      });
    }
    
    // In production, verify refresh token and get user
    // This is a simplified version
    
    res.json({
      success: true,
      data: {
        accessToken: 'new_access_token'
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/auth/me
 * Get current user
 */
router.get('/me', auth, async (req, res) => {
  res.json({
    success: true,
    data: {
      user: req.user
    }
  });
});

/**
 * POST /api/auth/logout
 * Logout user
 */
router.post('/logout', auth, async (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

module.exports = router;
