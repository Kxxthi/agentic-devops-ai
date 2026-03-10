/**
 * Monitoring Service
 * Provides real system monitoring using systeminformation
 */

const si = require('systeminformation');

class MonitoringService {
  constructor() {
    this.metricsHistory = [];
    this.maxHistorySize = 1000; // Keep last 1000 data points
    this.collectionInterval = null;
  }

  /**
   * Get CPU information
   */
  async getCpuMetrics() {
    try {
      const [load, cpu, processes] = await Promise.all([
        si.currentLoad(),
        si.cpu(),
        si.processes()
      ]);

      return {
        manufacturer: cpu.manufacturer,
        brand: cpu.brand,
        speed: cpu.speed,
        cores: cpu.cores,
        physicalCores: cpu.physicalCores,
        currentLoad: Math.round(load.currentLoad * 100) / 100,
        cpus: load.cpus.map((c, i) => ({
          core: i,
          load: Math.round(c.load * 100) / 100
        })),
        runningProcesses: processes.all,
        sleepingProcesses: processes.sleeping
      };
    } catch (error) {
      console.error('Error getting CPU metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get Memory information
   */
  async getMemoryMetrics() {
    try {
      const mem = await si.mem();

      return {
        total: mem.total,
        used: mem.used,
        free: mem.free,
        available: mem.available,
        usedPercent: Math.round((mem.used / mem.total) * 10000) / 100,
        freePercent: Math.round((mem.free / mem.total) * 10000) / 100,
        availablePercent: Math.round((mem.available / mem.total) * 10000) / 100,
        swapped: mem.swapped,
        swappedTotal: mem.swaptotal
      };
    } catch (error) {
      console.error('Error getting memory metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get Disk information
   */
  async getDiskMetrics() {
    try {
      const [fsSize, diskLayout, blockDevices] = await Promise.all([
        si.fsSize(),
        si.diskLayout(),
        si.blockDevices()
      ]);

      return {
        filesystems: fsSize.map(fs => ({
          fs: fs.fs,
          mount: fs.mount,
          type: fs.type,
          size: fs.size,
          used: fs.used,
          available: fs.available,
          usedPercent: Math.round(fs.use * 100) / 100
        })),
        disks: diskLayout.map(disk => ({
          name: disk.name,
          type: disk.type,
          size: disk.size,
          vendor: disk.vendor,
          serialNum: disk.serialNum
        })),
        blockDevices: blockDevices.map(dev => ({
          name: dev.name,
          type: dev.type,
          size: dev.size,
          mount: dev.mount
        }))
      };
    } catch (error) {
      console.error('Error getting disk metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get Network information
   */
  async getNetworkMetrics() {
    try {
      const [interfaces, stats, connections] = await Promise.all([
        si.networkInterfaces(),
        si.networkStats(),
        si.networkConnections()
      ]);

      return {
        interfaces: interfaces.filter(i => !i.internal).map(i => ({
          iface: i.iface,
          ip4: i.ip4,
          ip6: i.ip6,
          mac: i.mac,
          type: i.type,
          speed: i.speed,
          operstate: i.operstate
        })),
        stats: stats.map(s => ({
          iface: s.iface,
          rx_bytes: s.rx_bytes,
          tx_bytes: s.tx_bytes,
          rx_sec: s.rx_sec,
          tx_sec: s.tx_sec,
          ms: s.ms
        })),
        totalConnections: connections.length
      };
    } catch (error) {
      console.error('Error getting network metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get System information
   */
  async getSystemMetrics() {
    try {
      const [os, time, bios, baseboard] = await Promise.all([
        si.osInfo(),
        si.time(),
        si.bios(),
        si.baseboard()
      ]);

      return {
        os: {
          platform: os.platform,
          distro: os.distro,
          release: os.release,
          arch: os.arch,
          hostname: os.hostname,
          kernel: os.kernel,
          uptime: os.uptime
        },
        time: {
          current: time.current,
          uptime: time.uptime,
          timezone: time.timezone
        },
        bios: {
          vendor: bios.vendor,
          version: bios.version,
          releaseDate: bios.releaseDate
        },
        baseboard: {
          manufacturer: baseboard.manufacturer,
          model: baseboard.model,
          version: baseboard.version,
          serial: baseboard.serial
        }
      };
    } catch (error) {
      console.error('Error getting system metrics:', error.message);
      throw error;
    }
  }

  /**
   * Get container information (Docker)
   */
  async getContainerMetrics() {
    try {
      const docker = await si.dockerInfo();
      const containers = await si.dockerContainers();

      return {
        running: docker.Running,
        paused: docker.Paused,
        stopped: docker.Stopped,
        total: docker.Containers,
        containers: containers.map(c => ({
          id: c.id,
          name: c.name,
          image: c.image,
          state: c.state,
          status: c.status,
          created: c.created
        }))
      };
    } catch (error) {
      // Docker might not be available
      return {
        running: false,
        error: error.message,
        containers: []
      };
    }
  }

  /**
   * Get all metrics at once
   */
  async getAllMetrics() {
    try {
      const [cpu, memory, disk, network, system, containers] = await Promise.all([
        this.getCpuMetrics(),
        this.getMemoryMetrics(),
        this.getDiskMetrics(),
        this.getNetworkMetrics(),
        this.getSystemMetrics(),
        this.getContainerMetrics()
      ]);

      const metrics = {
        timestamp: new Date().toISOString(),
        cpu,
        memory,
        disk,
        network,
        system,
        containers
      };

      // Store in history
      this.addToHistory(metrics);

      return metrics;
    } catch (error) {
      console.error('Error getting all metrics:', error.message);
      throw error;
    }
  }

  /**
   * Add metrics to history
   */
  addToHistory(metrics) {
    this.metricsHistory.push(metrics);
    if (this.metricsHistory.length > this.maxHistorySize) {
      this.metricsHistory.shift();
    }
  }

  /**
   * Get metrics history
   */
  getHistory(since = null, limit = 100) {
    if (since) {
      const sinceDate = new Date(since);
      return this.metricsHistory
        .filter(m => new Date(m.timestamp) >= sinceDate)
        .slice(-limit);
    }
    return this.metricsHistory.slice(-limit);
  }

  /**
   * Clear metrics history
   */
  clearHistory() {
    this.metricsHistory = [];
  }

  /**
   * Start continuous monitoring
   */
  startMonitoring(intervalMs = 60000) {
    if (this.collectionInterval) {
      console.log('Monitoring already running');
      return;
    }

    console.log(`Starting monitoring with ${intervalMs}ms interval`);
    this.collectionInterval = setInterval(async () => {
      try {
        const metrics = await this.getAllMetrics();
        console.log(`Metrics collected: CPU ${metrics.cpu.currentLoad}%, Memory ${metrics.memory.usedPercent}%`);
      } catch (error) {
        console.error('Error in monitoring interval:', error.message);
      }
    }, intervalMs);
  }

  /**
   * Stop continuous monitoring
   */
  stopMonitoring() {
    if (this.collectionInterval) {
      clearInterval(this.collectionInterval);
      this.collectionInterval = null;
      console.log('Monitoring stopped');
    }
  }

  /**
   * Get health status based on metrics
   */
  async getHealthStatus() {
    try {
      const metrics = await this.getAllMetrics();
      
      const health = {
        status: 'healthy',
        checks: []
      };

      // Check CPU
      if (metrics.cpu.currentLoad > 90) {
        health.checks.push({
          service: 'cpu',
          status: 'critical',
          message: `CPU usage at ${metrics.cpu.currentLoad}%`
        });
        health.status = 'critical';
      } else if (metrics.cpu.currentLoad > 70) {
        health.checks.push({
          service: 'cpu',
          status: 'warning',
          message: `CPU usage at ${metrics.cpu.currentLoad}%`
        });
        if (health.status !== 'critical') health.status = 'warning';
      } else {
        health.checks.push({
          service: 'cpu',
          status: 'healthy',
          message: `CPU usage at ${metrics.cpu.currentLoad}%`
        });
      }

      // Check Memory
      if (metrics.memory.usedPercent > 90) {
        health.checks.push({
          service: 'memory',
          status: 'critical',
          message: `Memory usage at ${metrics.memory.usedPercent}%`
        });
        health.status = 'critical';
      } else if (metrics.memory.usedPercent > 70) {
        health.checks.push({
          service: 'memory',
          status: 'warning',
          message: `Memory usage at ${metrics.memory.usedPercent}%`
        });
        if (health.status !== 'critical') health.status = 'warning';
      } else {
        health.checks.push({
          service: 'memory',
          status: 'healthy',
          message: `Memory usage at ${metrics.memory.usedPercent}%`
        });
      }

      // Check Disk
      metrics.disk.filesystems.forEach(fs => {
        if (fs.usedPercent > 90) {
          health.checks.push({
            service: 'disk',
            status: 'critical',
            message: `Disk ${fs.mount} at ${fs.usedPercent}%`
          });
          health.status = 'critical';
        } else if (fs.usedPercent > 70) {
          health.checks.push({
            service: 'disk',
            status: 'warning',
            message: `Disk ${fs.mount} at ${fs.usedPercent}%`
          });
          if (health.status !== 'critical') health.status = 'warning';
        }
      });

      return health;
    } catch (error) {
      console.error('Error getting health status:', error.message);
      throw error;
    }
  }
}

// Export singleton instance
module.exports = new MonitoringService();
