/**
 * Health Service Tests
 */

// Mock dependencies
jest.mock('mongoose', () => ({
  connection: {
    readyState: 1,
  },
}));

jest.mock('axios', () => ({
  post: jest.fn(),
}));

jest.mock('../config', () => ({
  external: {
    groqApiKey: 'test-key',
    groqApiUrl: 'https://api.groq.com',
    groqModel: 'mixtral-8x7b',
  },
  notifications: {
    slack: {
      enabled: false,
    },
  },
}));

const healthService = require('../../src/services/health.service');

describe('Health Service Tests', () => {
  describe('checkMongoDB', () => {
    it('should return healthy status when connected', async () => {
      const result = await healthService.checkMongoDB();
      
      expect(result).toBeDefined();
      expect(result.status).toBe('healthy');
    });

    it('should return unhealthy status when disconnected', async () => {
      // Mock disconnected state
      const mongoose = require('mongoose');
      mongoose.connection.readyState = 0;
      
      const result = await healthService.checkMongoDB();
      
      expect(result.status).toBe('unhealthy');
      
      // Restore connected state
      mongoose.connection.readyState = 1;
    });
  });

  describe('getStatus', () => {
    it('should return current service status', () => {
      const status = healthService.getStatus();
      
      expect(status).toBeDefined();
      expect(status.mongodb).toBeDefined();
      expect(status.groq).toBeDefined();
      expect(status.slack).toBeDefined();
    });
  });

  describe('checkAll', () => {
    it('should check all services', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValue({ data: {} });
      
      const result = await healthService.checkAll();
      
      expect(result).toBeDefined();
      expect(result.overall).toBeDefined();
      expect(result.services).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });
  });
});
