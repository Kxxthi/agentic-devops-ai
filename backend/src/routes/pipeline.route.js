/**
 * Pipeline Routes
 */

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');

router.get('/', auth, async (req, res) => {
  res.json({ success: true, data: { pipelines: [] } });
});

router.get('/:id', auth, async (req, res) => {
  res.json({ success: true, data: { id: req.params.id } });
});

router.post('/', auth, async (req, res) => {
  res.json({ success: true, data: { id: Date.now().toString() } });
});

module.exports = router;
