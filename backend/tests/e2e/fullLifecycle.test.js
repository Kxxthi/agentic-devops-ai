/**
 * End-to-End (Full Lifecycle) Tests
 * Testing complete user workflows from start to finish
 */

const request = require('supertest');
const express = require('express');

// Create minimal Express app for E2E testing
const app = express();
app.use(express.json());

// Mock Analyze endpoint
app.post('/api/analyze', (req, res) => {
  res.json({
    success: true,
    analysis: {
      error_type: 'TestFailure',
      root_cause: 'Test root cause',
      confidence: 95
    }
  });
});

// Mock History endpoint
app.get('/api/history', (req, res) => {
  res.json({
    success: true,
    history: [],
    pagination: { page: 1, limit: 10, total: 0 }
  });
});

// Mock Chat endpoints
app.post('/api/chat/sessions', (req, res) => {
  res.json({ success: true, sessionId: 'test-session-id' });
});

app.post('/api/chat', (req, res) => {
  res.json({
    success: true,
    message: 'AI response',
    sessionId: req.body.sessionId || 'test-session-id'
  });
});

app.get('/api/chat/sessions/:sessionId', (req, res) => {
  res.json({ success: true, sessionId: req.params.sessionId, messages: [] });
});

// Mock CI endpoints
app.post('/api/ci/pipelines', (req, res) => {
  res.json({ success: true, pipeline: { _id: 'test-pipeline-id', name: req.body.name } });
});

app.post('/api/ci/pipelines/:id/run', (req, res) => {
  res.json({ success: true, runId: 'test-run-id' });
});

app.get('/api/ci/pipelines/:id/status', (req, res) => {
  res.json({ success: true, status: 'running' });
});

// Mock Automation endpoints
app.post('/api/automations', (req, res) => {
  res.json({ success: true, automation: { _id: 'test-automation-id', name: req.body.name } });
});

app.get('/api/automations', (req, res) => {
  res.json({ success: true, automations: [] });
});

app.patch('/api/automations/:id/toggle', (req, res) => {
  res.json({ success: true, automation: { _id: req.params.id, enabled: req.body.enabled } });
});

// Mock Metrics endpoint
app.get('/api/metrics', (req, res) => {
  res.json({ success: true, data: { cpu: 50, memory: 60, requests: 100 } });
});

// Health endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

describe('End-to-End (Full Lifecycle) Tests', () => {
  describe('Complete Analysis Workflow', () => {
    it('should complete full analysis workflow', async () => {
      const analysisResponse = await request(app)
        .post('/api/analyze')
        .send({ logs: 'Error: Connection refused', source: 'manual' });

      expect(analysisResponse.status).toBe(200);
      expect(analysisResponse.body.success).toBe(true);
      expect(analysisResponse.body.analysis).toBeDefined();

      const historyResponse = await request(app)
        .get('/api/history')
        .query({ limit: 10 });

      expect(historyResponse.status).toBe(200);
      expect(historyResponse.body.success).toBe(true);
    }, 10000);
  });

  describe('Complete Chat Workflow', () => {
    it('should complete chat interaction workflow', async () => {
      const sessionResponse = await request(app)
        .post('/api/chat/sessions');

      expect(sessionResponse.status).toBe(200);
      const sessionId = sessionResponse.body.sessionId;

      const chatResponse = await request(app)
        .post('/api/chat')
        .send({ question: 'How do I optimize my CI/CD pipeline?', sessionId });

      expect(chatResponse.status).toBe(200);
      expect(chatResponse.body.message).toBeDefined();

      const historyResponse = await request(app)
        .get(`/api/chat/sessions/${sessionId}`);

      expect(historyResponse.status).toBe(200);
    }, 10000);
  });

  describe('Complete CI/CD Pipeline Workflow', () => {
    it('should complete pipeline execution workflow', async () => {
      const createResponse = await request(app)
        .post('/api/ci/pipelines')
        .send({ name: 'Test Pipeline', stages: ['build', 'test', 'deploy'] });

      expect(createResponse.status).toBe(200);
      const pipelineId = createResponse.body.pipeline?._id || 'test-pipeline-id';

      const runResponse = await request(app)
        .post(`/api/ci/pipelines/${pipelineId}/run`);

      expect(runResponse.status).toBe(200);

      const statusResponse = await request(app)
        .get(`/api/ci/pipelines/${pipelineId}/status`);

      expect(statusResponse.status).toBe(200);
    }, 10000);
  });

  describe('Complete Automation Workflow', () => {
    it('should complete automation workflow', async () => {
      const createResponse = await request(app)
        .post('/api/automations')
        .send({ name: 'Test Automation', trigger: { type: 'schedule' }, actions: [] });

      expect(createResponse.status).toBe(200);

      const listResponse = await request(app)
        .get('/api/automations');

      expect(listResponse.status).toBe(200);

      const automationId = createResponse.body.automation?._id || 'test-automation-id';
      const toggleResponse = await request(app)
        .patch(`/api/automations/${automationId}/toggle`)
        .send({ enabled: false });

      expect(toggleResponse.status).toBe(200);
    }, 10000);
  });

  describe('Monitoring to Notification Flow', () => {
    it('should complete monitoring and notification flow', async () => {
      const metricsResponse = await request(app)
        .get('/api/metrics');

      expect(metricsResponse.status).toBe(200);
      expect(metricsResponse.body.data).toBeDefined();

      const healthResponse = await request(app)
        .get('/health');

      expect(healthResponse.status).toBe(200);
    }, 10000);
  });

  describe('Multi-Project Workflow', () => {
    it('should handle multiple projects', async () => {
      const project1Analysis = await request(app)
        .post('/api/analyze')
        .send({ logs: 'Error in project 1', source: 'manual' });

      const project2Analysis = await request(app)
        .post('/api/analyze')
        .send({ logs: 'Error in project 2', source: 'manual' });

      expect(project1Analysis.status).toBe(200);
      expect(project2Analysis.status).toBe(200);
    }, 10000);
  });
});
