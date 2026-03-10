/**
 * CI Routes
 */

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');

router.get('/', auth, async (req, res) => {
  res.json({ success: true, data: { pipelines: [] } });
});

router.get('/:id/status', auth, async (req, res) => {
  res.json({ success: true, data: { status: 'unknown' } });
});

module.exports = router;
