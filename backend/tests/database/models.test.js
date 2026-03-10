/**
 * Database Tests
 * Testing database models and operations
 */

const mongoose = require('mongoose');
const Chat = require('../../src/models/chat.model');
const Automation = require('../../src/models/automation.model');
const Analysis = require('../../src/models/analysis.model');

describe('Database Tests', () => {
  describe('Chat Model', () => {
    it('should create a chat session', async () => {
      const chat = new Chat({
        sessionId: 'test-session',
        messages: [],
        metadata: { source: 'test' },
      });

      const savedChat = await chat.save();

      expect(savedChat.sessionId).toBe('test-session');
      expect(savedChat._id).toBeDefined();
    });

    it('should add message to session', async () => {
      const chat = new Chat({
        sessionId: 'test-session-2',
        messages: [],
      });

      await chat.save();

      chat.messages.push({
        role: 'user',
        content: 'Test message',
        timestamp: new Date(),
      });

      const updatedChat = await chat.save();
      expect(updatedChat.messages.length).toBe(1);
      expect(updatedChat.messages[0].content).toBe('Test message');
    });

    it('should validate required fields', async () => {
      const chat = new Chat({});

      await expect(chat.save()).rejects.toThrow();
    });
  });

  describe('Automation Model', () => {
    it('should create an automation', async () => {
      const automation = new Automation({
        name: 'Test Automation',
        trigger: {
          type: 'schedule',
          config: { cron: '0 * * * *' },
        },
        actions: [
          {
            type: 'notification',
            config: { message: 'Test' },
          },
        ],
        enabled: true,
      });

      const savedAutomation = await automation.save();

      expect(savedAutomation.name).toBe('Test Automation');
      expect(savedAutomation.enabled).toBe(true);
    });

    it('should validate trigger configuration', async () => {
      const automation = new Automation({
        name: 'Test',
        trigger: {
          type: 'invalid-trigger',
        },
        actions: [],
      });

      await expect(automation.save()).rejects.toThrow();
    });
  });

  describe('Analysis Model', () => {
    it('should create an analysis record', async () => {
      const analysis = new Analysis({
        logs: 'Error: Test error',
        source: 'manual',
        result: {
          rootCause: 'Test cause',
          severity: 'high',
          recommendation: 'Fix it',
          confidence: 0.9,
        },
        status: 'completed',
      });

      const savedAnalysis = await analysis.save();

      expect(savedAnalysis.logs).toBe('Error: Test error');
      expect(savedAnalysis.status).toBe('completed');
    });

    it('should query by status', async () => {
      await Analysis.create({
        logs: 'Error 1',
        source: 'manual',
        result: {},
        status: 'completed',
      });

      await Analysis.create({
        logs: 'Error 2',
        source: 'manual',
        result: {},
        status: 'pending',
      });

      const completed = await Analysis.find({ status: 'completed' });
      expect(completed.length).toBe(1);
    });
  });
});
