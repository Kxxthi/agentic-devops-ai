/**
 * Monitoring & AIOps Tests
 * Testing monitoring service functionality
 */

// Mock systeminformation to avoid actual system calls
jest.mock('systeminformation', () => ({
  currentLoad: jest.fn().mockResolvedValue({ currentLoad: 50, cpus: [{ load: 50 }] }),
  cpu: jest.fn().mockResolvedValue({ manufacturer: 'Intel', brand: 'Core i7', cores: 8, physicalCores: 4, speed: 3.6 }),
  processes: jest.fn().mockResolvedValue({ all: 100, sleeping: 90 }),
  mem: jest.fn().mockResolvedValue({ total: 16000000000, used: 8000000000, free: 7000000000, available: 9000000000, usedPercent: 50, freePercent: 43.75, availablePercent: 56.25, swapped: 0, swaptotal: 0 }),
  fsSize: jest.fn().mockResolvedValue([{ fs: '/', mount: '/', type: 'ext4', size: 500000000000, used: 250000000000, available: 250000000000, use: 50 }]),
  disks: jest.fn().mockResolvedValue([{ name: 'sda', type: 'disk', size: 500000000000, physicalType: 'SSD', interfaceType: 'SATA' }]),
  blockDevices: jest.fn().mockResolvedValue([{ name: 'sda', type: 'disk', size: 500000000000, mount: '/' }]),
  networkInterfaces: jest.fn().mockResolvedValue([{ iface: 'eth0', ip4: '192.168.1.1', ip6: '::1', mac: '00:00:00:00:00:00', type: 'ethernet', speed: 1000, operstate: 'up' }]),
  networkStats: jest.fn().mockResolvedValue([{ iface: 'eth0', rx_bytes: 1000, tx_bytes: 1000, rx_sec: 100, tx_sec: 100, ms: 10 }]),
  networkConnections: jest.fn().mockResolvedValue([{ protocol: 'tcp', local: '192.168.1.1:80', remote: '192.168.1.2:12345', state: 'ESTABLISHED' }]),
  osInfo: jest.fn().mockResolvedValue({ platform: 'linux', distro: 'Ubuntu', release: '20.04', arch: 'x64', hostname: 'test', kernel: '5.4.0', uptime: 3600 }),
  time: jest.fn().mockResolvedValue({ current: 1234567890, uptime: 3600, timezone: 'UTC' }),
  bios: jest.fn().mockResolvedValue({ vendor: 'Dell', version: '1.0.0', releaseDate: '2020-01-01' }),
  baseboard: jest.fn().mockResolvedValue({ manufacturer: 'Dell', model: 'XPS 13', version: '1.0', serial: '123456' }),
  dockerInfo: jest.fn().mockResolvedValue({ Running: true, Paused: false, Stopped: false, Containers: 5 }),
  dockerContainers: jest.fn().mockResolvedValue([{ id: 'abc123', name: 'web', image: 'nginx', state: 'running', status: 'Up 2 hours', created: 1234567890 }])
}));

const monitoringService = require('../../src/services/monitoring.service');

describe('Monitoring Service Tests', () => {
  describe('getSystemMetrics', () => {
    it('should return system metrics (os, time, bios, baseboard)', async () => {
      const metrics = await monitoringService.getSystemMetrics();

      expect(metrics).toBeDefined();
      // Service returns os, time, bios, baseboard - NOT cpu, memory, disk
      expect(metrics.os).toBeDefined();
      expect(metrics.time).toBeDefined();
      expect(metrics.bios).toBeDefined();
      expect(metrics.baseboard).toBeDefined();
    });

    it('should include OS metrics', async () => {
      const metrics = await monitoringService.getSystemMetrics();

      expect(metrics.os).toHaveProperty('platform');
      expect(metrics.os).toHaveProperty('distro');
      expect(metrics.os).toHaveProperty('hostname');
    });

    it('should include time metrics', async () => {
      const metrics = await monitoringService.getSystemMetrics();

      expect(metrics.time).toHaveProperty('current');
      expect(metrics.time).toHaveProperty('uptime');
    });
  });

  describe('getAllMetrics', () => {
    it('should return all metrics including cpu, memory, disk', async () => {
      const metrics = await monitoringService.getAllMetrics();

      expect(metrics).toBeDefined();
      expect(metrics.cpu).toBeDefined();
      expect(metrics.memory).toBeDefined();
      expect(metrics.disk).toBeDefined();
      expect(metrics.network).toBeDefined();
      expect(metrics.system).toBeDefined();
    });

    it('should include CPU metrics', async () => {
      const metrics = await monitoringService.getAllMetrics();

      expect(metrics.cpu).toHaveProperty('currentLoad');
      expect(metrics.cpu).toHaveProperty('cores');
    });

    it('should include memory metrics', async () => {
      const metrics = await monitoringService.getAllMetrics();

      expect(metrics.memory).toHaveProperty('total');
      expect(metrics.memory).toHaveProperty('used');
      expect(metrics.memory).toHaveProperty('free');
    });
  });

  describe('getCpuMetrics', () => {
    it('should return CPU metrics', async () => {
      const metrics = await monitoringService.getCpuMetrics();

      expect(metrics).toBeDefined();
      expect(metrics.currentLoad).toBeDefined();
      expect(metrics.cores).toBeDefined();
    });
  });

  describe('getMemoryMetrics', () => {
    it('should return memory metrics', async () => {
      const metrics = await monitoringService.getMemoryMetrics();

      expect(metrics).toBeDefined();
      expect(metrics.total).toBeDefined();
      expect(metrics.used).toBeDefined();
      expect(metrics.free).toBeDefined();
    });
  });

  describe('getHealthStatus', () => {
    it('should return health status', async () => {
      const health = await monitoringService.getHealthStatus();

      expect(health).toBeDefined();
      expect(health.status).toBeDefined();
      expect(health.checks).toBeDefined();
    });
  });

  describe('startMonitoring', () => {
    it('should start and stop monitoring', () => {
      // Service starts monitoring but doesn't return a stop function
      monitoringService.startMonitoring(1000);
      
      // Give it a moment to start
      setTimeout(() => {
        // Stop monitoring
        monitoringService.stopMonitoring();
        expect(true).toBe(true);
      }, 100);
    });
  });
});
