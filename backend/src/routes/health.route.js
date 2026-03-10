/**
 * Integration Health Routes
 */

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const integrationHealth = require('../services/integrationHealth.service');

/**
 * GET /api/health/integrations
 * Get health status of all integrations
 */
router.get('/integrations', auth, async (req, res) => {
  try {
    const health = await integrationHealth.getAllIntegrationHealth();
    res.json(health);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/health/integrations/:name
 * Test specific integration
 */
router.get('/integrations/:name', auth, async (req, res) => {
  try {
    const { name } = req.params;
    const result = await integrationHealth.testIntegration(name);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/health/integrations/:name/test
 * Test specific integration connection
 */
router.post('/integrations/:name/test', auth, async (req, res) => {
  try {
    const { name } = req.params;
    const result = await integrationHealth.testIntegration(name);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;

