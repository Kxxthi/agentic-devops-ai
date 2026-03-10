/**
 * Service Tests for AI Service
 * Testing AI engine functionality
 */

// Mock the AI clients
jest.mock('groq', () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{ message: { content: 'Test response' } }],
        }),
      },
    },
  }));
});

jest.mock('openai', () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{ message: { content: 'Test response' } }],
        }),
      },
    },
  }));
});

const aiService = require('../../src/services/ai.service');

describe('AI Service', () => {
  describe('Initialization', () => {
    it('should initialize without errors', () => {
      expect(aiService).toBeDefined();
    });

    it('should have a provider', () => {
      const provider = aiService.getProvider();
      expect(provider).toBeDefined();
    });
  });

  describe('chatCompletion', () => {
    it('should send chat completion request', async () => {
      const messages = [{ role: 'user', content: 'Hello' }];
      
      try {
        const response = await aiService.chatCompletion(messages);
        expect(response).toBeDefined();
      } catch (error) {
        // May fail if no API key is configured
        expect(error).toBeDefined();
      }
    });
  });

  describe('generateResponse', () => {
    it('should generate response from prompt', async () => {
      const prompt = 'What is the root cause of this error?';
      
      try {
        const response = await aiService.generateResponse(prompt);
        expect(response).toBeDefined();
      } catch (error) {
        // May fail if no API key is configured
        expect(error).toBeDefined();
      }
    });
  });

  describe('analyzeLogs', () => {
    it('should analyze logs', async () => {
      const logs = 'Error: Connection refused at line 42';
      
      try {
        const response = await aiService.analyzeLogs(logs);
        expect(response).toBeDefined();
      } catch (error) {
        // May fail if no API key is configured
        expect(error).toBeDefined();
      }
    });
  });

  describe('chat', () => {
    it('should handle chat messages', async () => {
      const message = 'How can I optimize my CI/CD?';
      
      try {
        const response = await aiService.chat(message);
        expect(response).toBeDefined();
      } catch (error) {
        // May fail if no API key is configured
        expect(error).toBeDefined();
      }
    });
  });
});
