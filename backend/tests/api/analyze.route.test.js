/**
 * API Tests for Analyze Route
 * Testing analyze endpoint
 */

const request = require('supertest');
const express = require('express');

// Mock the analyze controller
jest.mock('../../src/controllers/analyze.controller', () => ({
  analyzePipeline: jest.fn((req, res) => {
    res.json({
      success: true,
      analysis: {
        rootCause: 'Test root cause',
        severity: 'high',
        recommendation: 'Test recommendation',
        confidence: 0.95,
      },
    });
  }),
}));

const analyzeRoute = require('../../src/routes/analyze.route');

const app = express();
app.use(express.json());
app.use('/api', analyzeRoute);

describe('Analyze Route API', () => {
  describe('POST /api/analyze', () => {
    it('should analyze logs successfully', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          logs: 'Error: Connection refused at line 42',
          source: 'manual',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.analysis).toBeDefined();
      expect(response.body.analysis.rootCause).toBe('Test root cause');
    });

    it('should return 400 for missing logs', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          source: 'manual',
        });

      expect(response.status).toBe(400);
    });

    it('should accept valid source values', async () => {
      const sources = ['manual', 'ci', 'webhook'];

      for (const source of sources) {
        const response = await request(app)
          .post('/api/analyze')
          .send({
            logs: 'Test logs',
            source,
          });

        expect(response.status).toBe(200);
      }
    });

    it('should reject invalid source values', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          logs: 'Test logs',
          source: 'invalid',
        });

      expect(response.status).toBe(400);
    });

    it('should handle empty logs', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          logs: '',
        });

      expect(response.status).toBe(400);
    });
  });
});
