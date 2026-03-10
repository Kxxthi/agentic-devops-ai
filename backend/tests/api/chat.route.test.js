/**
 * API Tests for Chat Route
 * Testing chat endpoint
 */

const request = require('supertest');
const express = require('express');

// Mock the chat controller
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
  getAllSessions: jest.fn((req, res) => {
    res.json({
      success: true,
      sessions: [],
    });
  }),
  deleteSession: jest.fn((req, res) => {
    res.json({
      success: true,
      message: 'Session deleted',
    });
  }),
  createSession: jest.fn((req, res) => {
    res.json({
      success: true,
      sessionId: 'new-session-id',
    });
  }),
  getModels: jest.fn((req, res) => {
    res.json({
      success: true,
      models: ['gpt-4', 'claude-3'],
    });
  }),
}));

const chatRoute = require('../../src/routes/chat.route');

const app = express();
app.use(express.json());
app.use('/api', chatRoute);

describe('Chat Route API', () => {
  describe('POST /api/chat', () => {
    it('should send chat message successfully', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({
          question: 'How can I optimize my CI/CD pipeline?',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('AI response');
      expect(response.body.sessionId).toBeDefined();
    });

    it('should return 400 for missing question', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({});

      expect(response.status).toBe(400);
    });

    it('should handle long questions', async () => {
      const longQuestion = 'a'.repeat(1001);
      const response = await request(app)
        .post('/api/chat')
        .send({
          question: longQuestion,
        });

      expect(response.status).toBe(400);
    });

    it('should handle non-string questions', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({
          question: 12345,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/chat/sessions', () => {
    it('should create new session', async () => {
      const response = await request(app)
        .post('/api/chat/sessions');

      expect(response.status).toBe(200);
      expect(response.body.sessionId).toBeDefined();
    });
  });

  describe('GET /api/chat/sessions', () => {
    it('should get all sessions', async () => {
      const response = await request(app)
        .get('/api/chat/sessions');

      expect(response.status).toBe(200);
      expect(response.body.sessions).toBeDefined();
    });
  });

  describe('GET /api/chat/models', () => {
    it('should get available models', async () => {
      const response = await request(app)
        .get('/api/chat/models');

      expect(response.status).toBe(200);
      expect(response.body.models).toBeDefined();
    });
  });
});
