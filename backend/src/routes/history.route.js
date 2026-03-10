/**
 * History Routes
 */

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const { getAnalysisHistory, getAnalytics } = require('../controllers/history.controller');

/**
 * GET /api/history
 * Get history records
 */
router.get('/', auth, async (req, res) => {
  try {
    const result = await getAnalysisHistory(req, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

/**
 * GET /api/analytics
 * Get analytics data
 */
router.get('/analytics', auth, async (req, res) => {
  try {
    const result = await getAnalytics(req, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: error.message }
    });
  }
});

/**
 * GET /api/history/:id
 * Get history item
 */
router.get('/:id', auth, async (req, res) => {
  res.json({
    success: true,
    data: { id: req.params.id }
  });
});

module.exports = router;

