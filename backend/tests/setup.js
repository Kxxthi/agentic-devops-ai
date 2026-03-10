/**
 * Jest Test Setup
 * Runs before each test file
 */

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Increase Jest timeout to 30 seconds for all tests
jest.setTimeout(30000);

// Global test variables
global.testUtils = {};
global.mongoServer = null;

// Setup MongoDB Memory Server
beforeAll(async () => {
  try {
    // Start MongoDB Memory Server with increased timeout and better settings
    global.mongoServer = await MongoMemoryServer.create({
      instance: {
        storageEngine: 'ephemeralForTest',
      },
      binary: {
        version: '7.0.4', // Use a specific version for stability
        skipMD5: true,
      },
      autoStart: true,
      instance: {
        port: null, // Let MongoDB pick an available port
      },
    });
    
    const mongoUri = global.mongoServer.getUri();
    
    // Close existing connection if any to avoid "Can't call openUri() on an active connection" error
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    
    // Connect to MongoDB with a longer timeout
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 30000, // Increase server selection timeout
      connectTimeoutMS: 30000, // Increase connection timeout
    });
    
    console.log('📦 Connected to MongoDB Memory Server');
  } catch (error) {
    console.warn('⚠️ Failed to start MongoDB Memory Server:', error.message);
    console.warn('⚠️ Tests that require MongoDB may fail, but E2E tests with mock data should still work');
    // Don't throw - allow tests to continue if they don't need MongoDB
  }
}, 300000); // Increase the beforeAll timeout to 5 minutes to allow MongoDB to download and start

// Cleanup between tests
afterEach(async () => {
  // Clear all collections
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// Disconnect after all tests
afterAll(async () => {
  await mongoose.disconnect();
  if (global.mongoServer) {
    await global.mongoServer.stop();
  }
  console.log('📦 MongoDB Memory Server stopped');
});

// Mock console methods to reduce noise in tests
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

// Restore console methods after tests
afterAll(() => {
  // Use jest.restoreAllMocks() to restore all mocks created with jest.spyOn()
  jest.restoreAllMocks();
});

// Global test helpers
global.testUtils = {
  // Create a mock request
  createMockRequest: (overrides = {}) => ({
    body: {},
    query: {},
    params: {},
    headers: {},
    ip: '127.0.0.1',
    method: 'GET',
    path: '/',
    ...overrides,
  }),

  // Create a mock response
  createMockResponse: () => {
    const res = {
      statusCode: 200,
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
      end: jest.fn().mockReturnThis(),
    };
    return res;
  },

  // Create a mock next function
  createMockNext: () => jest.fn(),

  // Wait for a promise to resolve
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};
