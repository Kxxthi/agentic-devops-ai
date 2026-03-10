/**
 * Health Service
 */

const os = require('os');
const mongoose = require('mongoose');
const config = require('../config');

class HealthService {
  constructor() {
    this.startTime = Date.now();
  }

  async initialize() {
    console.log('✅ Health service initialized');
  }

  async getHealthCheck() {
    const uptime = process.uptime();
    const memoryUsage = process.memoryUsage();
    const cpuLoad = os.loadavg();
    
    let dbStatus = 'disconnected';
    let dbLatency = null;
    
    if (mongoose.connection.readyState === 1) {
      dbStatus = 'connected';
      try {
        const start = Date.now();
        await mongoose.connection.db.admin().ping();
        dbLatency = Date.now() - start;
      } catch (error) {
        dbStatus = 'error';
      }
    }

    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(uptime / 60)}m ${Math.floor(uptime % 60)}s`,
      version: '1.0.0',
      environment: config.nodeEnv,
      system: {
        platform: os.platform(),
        arch: os.arch(),
        cpus: os.cpus().length,
        totalMemory: `${Math.round(os.totalmem() / 1024 / 1024 / 1024)} GB`,
        freeMemory: `${Math.round(os.freemem() / 1024 / 1024 / 1024)} GB`,
        cpuLoad: {
          '1m': cpuLoad[0].toFixed(2),
          '5m': cpuLoad[1].toFixed(2),
          '15m': cpuLoad[2].toFixed(2)
        }
      },
      process: {
        pid: process.pid,
        nodeVersion: process.version,
        memory: {
          rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
          heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
          heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
          external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`
        }
      },
      dependencies: {
        mongoose: mongoose.version,
        node: process.version
      },
      database: {
        status: dbStatus,
        latency: dbLatency ? `${dbLatency}ms` : null
      }
    };
  }

  async get readiness() {
    return {
      ready: mongoose.connection.readyState === 1,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = new HealthService();
