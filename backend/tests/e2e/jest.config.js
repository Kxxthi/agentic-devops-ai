/**
 * Jest Configuration for E2E Tests
 * Uses minimal setup since E2E tests create their own mock Express apps
 */

module.exports = {
  // Test environment
  testEnvironment: 'node',
  
  // Test match patterns
  testMatch: [
    '**/tests/e2e/**/*.test.js',
  ],
  
  // Ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
  ],
  
  // No setup files for E2E tests - they create their own mock apps
  setupFilesAfterEnv: [],
  
  // Test timeout - E2E tests might take longer
  testTimeout: 30000,
  
  // Verbose output
  verbose: true,
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Reset modules between tests
  resetModules: false,
  
  // Restore mock state between tests
  restoreMocks: true,
};
