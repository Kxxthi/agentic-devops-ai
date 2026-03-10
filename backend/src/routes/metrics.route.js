/**
 * Metrics Routes
 */

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');

router.get('/', auth, async (req, res) => {
  res.json({ success: true, data: { metrics: {} } });
});

module.exports = router;
