/**
 * Automation Routes
 */

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');

/**
 * GET /api/automations
 * Get automations
 */
router.get('/', auth, async (req, res) => {
  res.json({ success: true, data: { automations: [] } });
});

/**
 * POST /api/automations
 * Create automation
 */
router.post('/', auth, async (req, res) => {
  res.json({ success: true, data: { id: Date.now().toString() } });
});

module.exports = router;
