/**
 * Scheduler Service
 * Provides cron job scheduling for automated tasks
 */

const cron = require("node-cron");
const config = require("../config");
const Analysis = require("../models/analysis.model");

class SchedulerService {
  constructor() {
    this.jobs = new Map();
    this.isRunning = false;
  }

  /**
   * Initialize all scheduled jobs
   */
  initialize() {
    if (!config.features.schedulerEnabled) {
      console.log("Scheduler is disabled");
      return;
    }

    console.log("Initializing scheduled jobs...");

    // Cleanup old analysis records
    this.scheduleJob(
      "cleanup",
      config.scheduler.analysisCleanupCron,
      () => this.cleanupOldRecords()
    );

    // Health check
    this.scheduleJob(
      "healthCheck",
      config.scheduler.healthCheckCron,
      () => this.performHealthCheck()
    );

    // Metrics collection
    this.scheduleJob(
      "metrics",
      config.scheduler.metricsCollectionCron,
      () => this.collectMetrics()
    );

    this.isRunning = true;
    console.log("Scheduled jobs initialized");
  }

  /**
   * Schedule a job
   */
  scheduleJob(name, cronExpression, task) {
    if (this.jobs.has(name)) {
      console.warn(`Job ${name} already exists`);
      return;
    }

    if (!cron.validate(cronExpression)) {
      console.error(` Invalid cron expression for job ${name}: ${cronExpression}`);
      return;
    }

    const job = cron.schedule(cronExpression, async () => {
      try {
        console.log(`Running scheduled job: ${name}`);
        await task();
      } catch (error) {
        console.error(`Error running job ${name}:`, error);
      }
    });

    this.jobs.set(name, job);
    console.log(`Scheduled job: ${name} (${cronExpression})`);
  }

  /**
   * Stop a specific job
   */
  stopJob(name) {
    const job = this.jobs.get(name);
    if (job) {
      job.stop();
      this.jobs.delete(name);
      console.log(`Stopped job: ${name}`);
    }
  }

  /**
   * Stop all jobs
   */
  stopAll() {
    this.jobs.forEach((job, name) => {
      job.stop();
    });
    this.jobs.clear();
    this.isRunning = false;
    console.log("All scheduled jobs stopped");
  }

  /**
   * Cleanup old analysis records
   */
  async cleanupOldRecords() {
    try {
      const retentionDays = config.analytics.retentionDays;
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      const result = await Analysis.deleteMany({
        createdAt: { $lt: cutoffDate },
      });

      console.log(`Cleaned up ${result.deletedCount} old analysis records`);
    } catch (error) {
      console.error("Error cleaning up old records:", error);
    }
  }

  /**
   * Perform health check
   */
  async performHealthCheck() {
    const healthService = require("./health.service");
    try {
      await healthService.checkAll();
    } catch (error) {
      console.error("Error performing health check:", error);
    }
  }

  /**
   * Collect metrics
   */
  async collectMetrics() {
    // Placeholder for metrics collection
  }

  /**
   * Get job status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      jobs: Array.from(this.jobs.keys()),
    };
  }
}

// Export singleton instance
module.exports = new SchedulerService();
