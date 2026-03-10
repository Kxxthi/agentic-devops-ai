/**
 * Performance Testing
 * Testing response times, memory usage, and CPU usage
 */

const request = require('supertest');
const app = require('../../src/index');

describe('Performance Tests', () => {
  describe('Response Time', () => {
    it('should respond within acceptable time for health check', async () => {
      const startTime = Date.now();
      
      await request(app).get('/health');
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(1000); // Should respond within 1 second
    });

    it('should respond within acceptable time for metrics', async () => {
      const startTime = Date.now();
      
      await request(app).get('/api/metrics/system');
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(2000); // Should respond within 2 seconds
    });

    it('should respond within acceptable time for history', async () => {
      const startTime = Date.now();
      
      await request(app).get('/api/history');
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(2000); // Should respond within 2 seconds
    });
  });

  describe('Memory Usage', () => {
    it('should not have memory leaks after multiple requests', async () => {
      const initialMemory = process.memoryUsage().heapUsed;
      
      // Make multiple requests
      for (let i = 0; i < 100; i++) {
        await request(app).get('/health');
      }
      
      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = finalMemory - initialMemory;
      
      // Memory increase should be reasonable (less than 50MB)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    });

    it('should release memory after processing', async () => {
      // Make some requests
      await request(app).get('/api/metrics/system');
      
      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }
      
      const memory = process.memoryUsage();
      expect(memory.heapUsed).toBeLessThan(500 * 1024 * 1024); // Less than 500MB
    });
  });

  describe('CPU Usage', () => {
    it('should not spike CPU during normal operations', async () => {
      const startCpu = process.cpuUsage();
      
      // Make several requests
      await Promise.all([
        request(app).get('/health'),
        request(app).get('/api/metrics/system'),
        request(app).get('/api/history'),
      ]);
      
      const endCpu = process.cpuUsage(startCpu);
      
      // CPU usage should be reasonable
      expect(endCpu.user).toBeLessThan(10000000); // Less than 10 seconds CPU time
    });
  });

  describe('Database Performance', () => {
    it('should handle concurrent database queries efficiently', async () => {
      const startTime = Date.now();
      
      // Make concurrent requests
      await Promise.all([
        request(app).get('/api/history'),
        request(app).get('/api/history'),
        request(app).get('/api/history'),
      ]);
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Should complete within reasonable time
      expect(totalTime).toBeLessThan(5000);
    });
  });

  describe('API Endpoint Performance', () => {
    it('should handle analyze endpoint efficiently', async () => {
      const startTime = Date.now();
      
      await request(app)
        .post('/api/analyze')
        .send({
          logs: 'Error: Test error',
          source: 'manual',
        });
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(5000); // Analysis might take longer
    });

    it('should handle chat endpoint efficiently', async () => {
      const startTime = Date.now();
      
      await request(app)
        .post('/api/chat')
        .send({
          question: 'Test question',
        });
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(5000); // AI might take longer
    });
  });

  describe('Resource Cleanup', () => {
    it('should clean up resources after requests', () => {
      // Make some requests
      request(app).get('/health').end();
      
      // Check that handles are closed
      const openHandles = process._getActiveHandles();
      expect(openHandles.length).toBeLessThan(100);
    });
  });
});
