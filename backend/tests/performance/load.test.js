/**
 * Load/Stress Testing
 * Testing concurrent users and peak load
 */

const request = require('supertest');
const app = require('../../src/index');

describe('Load/Stress Tests', () => {
  describe('Concurrent Users', () => {
    it('should handle 10 concurrent requests', async () => {
      const promises = [];
      
      for (let i = 0; i < 10; i++) {
        promises.push(request(app).get('/health'));
      }
      
      const results = await Promise.all(promises);
      
      // All requests should succeed
      results.forEach(res => {
        expect(res.status).toBe(200);
      });
    }, 10000);

    it('should handle 50 concurrent requests', async () => {
      const promises = [];
      
      for (let i = 0; i < 50; i++) {
        promises.push(request(app).get('/health'));
      }
      
      const results = await Promise.all(promises);
      
      // Most requests should succeed (allow some failures under load)
      const successfulRequests = results.filter(res => res.status === 200);
      expect(successfulRequests.length).toBeGreaterThan(40); // At least 80% success
    }, 20000);

    it('should handle 100 concurrent requests', async () => {
      const promises = [];
      
      for (let i = 0; i < 100; i++) {
        promises.push(request(app).get('/health'));
      }
      
      const results = await Promise.all(promises);
      
      // Should handle load gracefully
      const successfulRequests = results.filter(res => res.status === 200);
      expect(successfulRequests.length).toBeGreaterThan(50); // At least 50% success
    }, 30000);
  });

  describe('Peak Load', () => {
    it('should handle rapid successive requests', async () => {
      const startTime = Date.now();
      let successCount = 0;
      
      // Send 100 requests as fast as possible
      for (let i = 0; i < 100; i++) {
        try {
          const res = await request(app).get('/health');
          if (res.status === 200) successCount++;
        } catch (e) {
          // Ignore errors under load
        }
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should complete within reasonable time
      expect(duration).toBeLessThan(30000);
      expect(successCount).toBeGreaterThan(0);
    }, 30000);

    it('should recover after peak load', async () => {
      // Send burst of requests
      for (let i = 0; i < 50; i++) {
        await request(app).get('/health');
      }
      
      // Wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Should recover and respond normally
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
    });
  });

  describe('Stress Limits', () => {
    it('should handle sustained load over time', async () => {
      const startTime = Date.now();
      let totalRequests = 0;
      let successfulRequests = 0;
      
      // Run for 10 seconds
      while (Date.now() - startTime < 10000) {
        try {
          const res = await request(app).get('/health');
          totalRequests++;
          if (res.status === 200) successfulRequests++;
        } catch (e) {
          totalRequests++;
        }
      }
      
      // Should handle sustained load
      expect(totalRequests).toBeGreaterThan(50);
      expect(successfulRequests / totalRequests).toBeGreaterThan(0.5); // >50% success rate
    }, 15000);

    it('should degrade gracefully under extreme load', async () => {
      const promises = [];
      
      // Send 200 requests
      for (let i = 0; i < 200; i++) {
        promises.push(
          request(app)
            .get('/health')
            .catch(() => ({ status: 503 }))
        );
      }
      
      const results = await Promise.all(promises);
      
      // Some requests may fail but system should remain stable
      const statusCodes = results.map(r => r.status);
      expect(statusCodes).toContain(200); // At least some should succeed
    }, 30000);
  });

  describe('API Endpoints Under Load', () => {
    it('should handle concurrent POST requests', async () => {
      const promises = [];
      
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .post('/api/analyze')
            .send({
              logs: 'Error: Test',
              source: 'test',
            })
        );
      }
      
      const results = await Promise.all(promises);
      const successful = results.filter(r => r.status === 200);
      
      expect(successful.length).toBeGreaterThan(0);
    }, 15000);

    it('should handle concurrent chat requests', async () => {
      const promises = [];
      
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .post('/api/chat')
            .send({
              question: 'Test question',
            })
        );
      }
      
      const results = await Promise.all(promises);
      
      // Should handle gracefully
      results.forEach(res => {
        expect([200, 500, 503]).toContain(res.status);
      });
    }, 15000);
  });

  describe('Resource Limits', () => {
    it('should not exceed memory limits under load', async () => {
      // Generate load
      for (let i = 0; i < 50; i++) {
        await request(app).get('/api/metrics');
      }
      
      const memory = process.memoryUsage();
      expect(memory.heapUsed).toBeLessThan(500 * 1024 * 1024); // < 500MB
    });

    it('should maintain stability under prolonged load', async () => {
      const initialMemory = process.memoryUsage().heapUsed;
      
      // Sustained load
      for (let i = 0; i < 100; i++) {
        await request(app).get('/health');
      }
      
      const finalMemory = process.memoryUsage().heapUsed;
      const increase = finalMemory - initialMemory;
      
      // Memory increase should be reasonable
      expect(increase).toBeLessThan(100 * 1024 * 1024); // < 100MB increase
    });
  });
});
