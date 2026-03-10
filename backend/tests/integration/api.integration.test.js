/**
 * Integration Tests
 * Testing full API workflows
 */

const request = require('supertest');
const express = require('express');

// Mock all controllers
jest.mock('../../src/controllers/analyze.controller', () => ({
  analyzePipeline: jest.fn((req, res) => {
    res.json({
      success: true,
      analysis: {
        rootCause: 'Test root cause',
        severity: 'high',
        recommendation: 'Fix the connection issue',
        confidence: 0.95,
      },
    });
  }),
}));

jest.mock('../../src/controllers/chat.controller', () => ({
  chatWithSystem: jest.fn((req, res) => {
    res.json({
      success: true,
      message: 'AI response',
      sessionId: 'test-session-id',
    });
  }),
  getChatHistory: jest.fn((req, res) => {
    res.json({
      success: true,
      messages: [],
    });
  }),
}));

jest.mock('../../src/controllers/history.controller', () => ({
  getAnalysisHistory: jest.fn((req, res) => {
    res.json({
      success: true,
      history: [],
    });
  }),
  getAnalytics: jest.fn((req, res) => {
    res.json({
      success: true,
      analytics: {},
    });
  }),
}));

// Import routes
const analyzeRoute = require('../../src/routes/analyze.route');
const chatRoute = require('../../src/routes/chat.route');
const historyRoute = require('../../src/routes/history.route');

// Create test app
const app = express();
app.use(express.json());
app.use('/api', analyzeRoute);
app.use('/api', chatRoute);
app.use('/api', historyRoute);

describe('API Integration Tests', () => {
  describe('Full Analysis Workflow', () => {
    it('should complete analyze and history workflow', async () => {
      // Step 1: Submit analysis
      const analyzeResponse = await request(app)
        .post('/api/analyze')
        .send({
          logs: 'Error: Connection refused at line 42',
          source: 'manual',
        });

      expect(analyzeResponse.status).toBe(200);
      expect(analyzeResponse.body.success).toBe(true);
      expect(analyzeResponse.body.analysis).toBeDefined();

      // Step 2: Get history
      const historyResponse = await request(app)
        .get('/api/history');

      expect(historyResponse.status).toBe(200);
      expect(historyResponse.body.success).toBe(true);
    });
  });

  describe('Chat Workflow', () => {
    it('should handle chat and history workflow', async () => {
      // Step 1: Send chat message
      const chatResponse = await request(app)
        .post('/api/chat')
        .send({
          question: 'How to optimize CI/CD?',
        });

      expect(chatResponse.status).toBe(200);
      expect(chatResponse.body.success).toBe(true);
      expect(chatResponse.body.sessionId).toBeDefined();

      // Step 2: Get chat history
      const historyResponse = await request(app)
        .get('/api/chat/sessions/test-session-id');

      expect(historyResponse.status).toBe(200);
    });
  });

  describe('Analytics Workflow', () => {
    it('should retrieve analytics data', async () => {
      const response = await request(app)
        .get('/api/analytics');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
