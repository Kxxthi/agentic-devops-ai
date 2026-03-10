/**
 * Jest Test Teardown
 * Runs after all tests complete
 */

module.exports = async function teardown() {
  // Cleanup after all tests
  console.log('🧹 Running test teardown...');
  
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
  
  console.log('✅ Test teardown complete');
};
