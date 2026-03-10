/**
 * CI Pipeline Monitor Service
 * Tracks CI pipeline execution duration, failure trends, and health metrics
 */

const mongoose = require('mongoose');
const config = require('../config');

// Pipeline Run Schema
const pipelineRunSchema = new mongoose.Schema({
  pipelineId: {
    type: String,
    required: true,
    index: true
  },
  pipelineName: {
    type: String,
    required: true
  },
  provider: {
    type: String,
    enum: ['github', 'gitlab', 'jenkins', 'azure', 'bitbucket', 'custom'],
    required: true
  },
  organizationId: {
    type: String,
    index: true
  },
  projectId: {
    type: String,
    index: true
  },
  runNumber: {
    type: Number
  },
  branch: {
    type: String
  },
  commit: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'success', 'failed', 'cancelled', 'skipped'],
    required: true,
    index: true
  },
  startedAt: {
    type: Date,
    required: true
  },
  finishedAt: {
    type: Date
  },
  duration: {
    type: Number // in milliseconds
  },
  triggeredBy: {
    type: String
  },
  triggerType: {
    type: String,
    enum: ['push', 'pull_request', 'schedule', 'manual', 'api', 'webhook', 'unknown']
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  errorMessage: {
    type: String
  },
  stages: [{
    name: String,
    status: String,
    startedAt: Date,
    finishedAt: Date,
    duration: Number
  }]
}, {
  timestamps: true
});

// Indexes for common queries
pipelineRunSchema.index({ provider: 1, status: 1 });
pipelineRunSchema.index({ organizationId: 1, createdAt: -1 });
pipelineRunSchema.index({ pipelineId: 1, runNumber: -1 });

let PipelineRun;
const getPipelineRunModel = () => {
  if (!PipelineRun && mongoose.connection.readyState === 1) {
    PipelineRun = mongoose.model('CIPipelineRun', pipelineRunSchema);
  }
  return PipelineRun;
};

class CIPipelineMonitorService {
  constructor() {
    this.buffer = [];
    this.bufferSize = 50;
    this.flushInterval = 30000; // 30 seconds
    this.startFlushTimer();
  }

  /**
   * Start periodic flush timer
   */
  startFlushTimer() {
    setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  /**
   * Flush buffered runs to database
   */
  async flush() {
    if (this.buffer.length === 0) return;
    
    const runsToWrite = [...this.buffer];
    this.buffer = [];
    
    const PipelineRunModel = getPipelineRunModel();
    if (!PipelineRunModel) {
      console.log('📊 CI Pipeline monitor buffered:', runsToWrite.length, 'runs');
      return;
    }

    try {
      await PipelineRunModel.insertMany(runsToWrite, { ordered: false });
      console.log('✅ CI Pipeline runs written:', runsToWrite.length);
    } catch (error) {
      console.error('❌ Failed to write CI Pipeline runs:', error.message);
      this.buffer = [...runsToWrite, ...this.buffer];
    }
  }

  /**
   * Record a pipeline run start
   */
  async recordRunStart(pipelineData) {
    const run = {
      pipelineId: pipelineData.pipelineId,
      pipelineName: pipelineData.pipelineName,
      provider: pipelineData.provider,
      organizationId: pipelineData.organizationId,
      projectId: pipelineData.projectId,
      runNumber: pipelineData.runNumber,
      branch: pipelineData.branch,
      commit: pipelineData.commit,
      status: 'running',
      startedAt: pipelineData.startedAt || new Date(),
      triggeredBy: pipelineData.triggeredBy,
      triggerType: pipelineData.triggerType || 'unknown',
      metadata: pipelineData.metadata
    };

    this.buffer.push(run);
    
    if (this.buffer.length >= this.bufferSize) {
      await this.flush();
    }

    return run;
  }

  /**
   * Record a pipeline run completion
   */
  async recordRunComplete(pipelineId, runData) {
    const run = {
      pipelineId: pipelineId,
      pipelineName: runData.pipelineName,
      provider: runData.provider,
      organizationId: runData.organizationId,
      projectId: runData.projectId,
      runNumber: runData.runNumber,
      branch: runData.branch,
      commit: runData.commit,
      status: runData.status,
      startedAt: runData.startedAt,
      finishedAt: runData.finishedAt || new Date(),
      duration: runData.duration,
      triggeredBy: runData.triggeredBy,
      triggerType: runData.triggerType,
      metadata: runData.metadata,
      errorMessage: runData.errorMessage,
      stages: runData.stages
    };

    this.buffer.push(run);
    
    if (this.buffer.length >= this.bufferSize) {
      await this.flush();
    }

    return run;
  }

  /**
   * Get pipeline health metrics
   */
  async getPipelineHealth(pipelineId, timeRange = '7d') {
    const PipelineRunModel = getPipelineRunModel();
    if (!PipelineRunModel) return null;

    const startDate = this.getStartDate(timeRange);
    
    const runs = await PipelineRunModel.find({
      pipelineId,
      startedAt: { $gte: startDate }
    }).sort({ startedAt: -1 }).lean();

    if (runs.length === 0) {
      return {
        pipelineId,
        totalRuns: 0,
        successRate: 0,
        avgDuration: 0,
        failureTrend: []
      };
    }

    const totalRuns = runs.length;
    const successfulRuns = runs.filter(r => r.status === 'success').length;
    const failedRuns = runs.filter(r => r.status === 'failed').length;
    
    // Calculate average duration
    const completedRuns = runs.filter(r => r.duration);
    const avgDuration = completedRuns.length > 0
      ? completedRuns.reduce((sum, r) => sum + r.duration, 0) / completedRuns.length
      : 0;

    // Calculate failure trend (daily)
    const failureTrend = this.calculateDailyTrend(runs);

    return {
      pipelineId,
      pipelineName: runs[0]?.pipelineName,
      totalRuns,
      successfulRuns,
      failedRuns,
      successRate: Math.round((successfulRuns / totalRuns) * 100),
      avgDuration: Math.round(avgDuration),
      avgDurationMinutes: Math.round(avgDuration / 60000),
      failureTrend,
      lastRun: runs[0] ? {
        status: runs[0].status,
        startedAt: runs[0].startedAt,
        finishedAt: runs[0].finishedAt,
        duration: runs[0].duration
      } : null
    };
  }

  /**
   * Get organization-wide CI health
   */
  async getOrganizationHealth(organizationId, timeRange = '7d') {
    const PipelineRunModel = getPipelineRunModel();
    if (!PipelineRunModel) return null;

    const startDate = this.getStartDate(timeRange);
    
    const runs = await PipelineRunModel.find({
      organizationId,
      startedAt: { $gte: startDate }
    }).sort({ startedAt: -1 }).lean();

    if (runs.length === 0) {
      return {
        organizationId,
        totalRuns: 0,
        successRate: 0,
        avgDuration: 0,
        pipelineStats: []
      };
    }

    // Group by pipeline
    const pipelineMap = new Map();
    runs.forEach(run => {
      if (!pipelineMap.has(run.pipelineId)) {
        pipelineMap.set(run.pipelineId, {
          pipelineId: run.pipelineId,
          pipelineName: run.pipelineName,
          runs: []
        });
      }
      pipelineMap.get(run.pipelineId).runs.push(run);
    });

    const pipelineStats = Array.from(pipelineMap.values()).map(p => {
      const total = p.runs.length;
      const success = p.runs.filter(r => r.status === 'success').length;
      const durations = p.runs.filter(r => r.duration).map(r => r.duration);
      const avgDuration = durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;

      return {
        pipelineId: p.pipelineId,
        pipelineName: p.pipelineName,
        totalRuns: total,
        successfulRuns: success,
        failedRuns: total - success,
        successRate: Math.round((success / total) * 100),
        avgDurationMinutes: Math.round(avgDuration / 60000)
      };
    });

    const totalRuns = runs.length;
    const successfulRuns = runs.filter(r => r.status === 'success').length;
    const completedRuns = runs.filter(r => r.duration);
    const avgDuration = completedRuns.length > 0
      ? completedRuns.reduce((sum, r) => sum + r.duration, 0) / completedRuns.length
      : 0;

    return {
      organizationId,
      totalRuns,
      successfulRuns,
      failedRuns: totalRuns - successfulRuns,
      successRate: Math.round((successfulRuns / totalRuns) * 100),
      avgDurationMinutes: Math.round(avgDuration / 60000),
      pipelineCount: pipelineStats.length,
      pipelineStats,
      // By trigger type
      byTriggerType: this.groupByTriggerType(runs),
      // By provider
      byProvider: this.groupByProvider(runs)
    };
  }

  /**
   * Get execution duration trends
   */
  async getDurationTrends(pipelineId, timeRange = '30d') {
    const PipelineRunModel = getPipelineRunModel();
    if (!PipelineRunModel) return null;

    const startDate = this.getStartDate(timeRange);
    
    const runs = await PipelineRunModel.find({
      pipelineId,
      startedAt: { $gte: startDate },
      status: { $in: ['success', 'failed'] },
      duration: { $exists: true }
    }).sort({ startedAt: 1 }).lean();

    // Group by day and calculate averages
    const dailyAverages = new Map();
    
    runs.forEach(run => {
      const date = run.startedAt.toISOString().split('T')[0];
      if (!dailyAverages.has(date)) {
        dailyAverages.set(date, { durations: [], count: 0 });
      }
      const day = dailyAverages.get(date);
      day.durations.push(run.duration);
      day.count++;
    });

    const trends = Array.from(dailyAverages.entries()).map(([date, data]) => ({
      date,
      avgDuration: Math.round(data.durations.reduce((a, b) => a + b, 0) / data.count),
      avgDurationMinutes: Math.round(data.durations.reduce((a, b) => a + b, 0) / data.count / 60000),
      count: data.count
    }));

    return {
      pipelineId,
      timeRange,
      dataPoints: trends.length,
      trends,
      overall: {
        minDuration: Math.round(Math.min(...runs.map(r => r.duration)) / 60000),
        maxDuration: Math.round(Math.max(...runs.map(r => r.duration)) / 60000),
        avgDuration: Math.round(runs.reduce((a, b) => a + b.duration, 0) / runs.length / 60000)
      }
    };
  }

  /**
   * Get failure analysis
   */
  async getFailureAnalysis(pipelineId, timeRange = '30d') {
    const PipelineRunModel = getPipelineRunModel();
    if (!PipelineRunModel) return null;

    const startDate = this.getStartDate(timeRange);
    
    const failedRuns = await PipelineRunModel.find({
      pipelineId,
      startedAt: { $gte: startDate },
      status: 'failed'
    }).sort({ startedAt: -1 }).lean();

    // Analyze error patterns
    const errorPatterns = new Map();
    failedRuns.forEach(run => {
      const errorMsg = run.errorMessage || 'Unknown error';
      const pattern = this.extractErrorPattern(errorMsg);
      
      if (!errorPatterns.has(pattern)) {
        errorPatterns.set(pattern, { count: 0, examples: [], branches: new Set() });
      }
      const entry = errorPatterns.get(pattern);
      entry.count++;
      if (entry.examples.length < 3) {
        entry.examples.push({ message: errorMsg, date: run.startedAt });
      }
      if (run.branch) {
        entry.branches.add(run.branch);
      }
    });

    const analysis = Array.from(errorPatterns.entries()).map(([pattern, data]) => ({
      pattern,
      count: data.count,
      percentage: Math.round((data.count / failedRuns.length) * 100),
      branches: Array.from(data.branches),
      examples: data.examples
    })).sort((a, b) => b.count - a.count);

    return {
      pipelineId,
      timeRange,
      totalFailures: failedRuns.length,
      analysis
    };
  }

  /**
   * Get recent runs
   */
  async getRecentRuns(pipelineId, limit = 10) {
    const PipelineRunModel = getPipelineRunModel();
    if (!PipelineRunModel) return [];

    return await PipelineRunModel.find({ pipelineId })
      .sort({ startedAt: -1 })
      .limit(limit)
      .lean();
  }

  /**
   * Helper: Calculate daily trend
   */
  calculateDailyTrend(runs) {
    const dailyStats = new Map();
    
    runs.forEach(run => {
      const date = run.startedAt.toISOString().split('T')[0];
      if (!dailyStats.has(date)) {
        dailyStats.set(date, { success: 0, failed: 0, total: 0 });
      }
      const day = dailyStats.get(date);
      day.total++;
      if (run.status === 'success') {
        day.success++;
      } else if (run.status === 'failed') {
        day.failed++;
      }
    });

    return Array.from(dailyStats.entries()).map(([date, stats]) => ({
      date,
      total: stats.total,
      success: stats.success,
      failed: stats.failed,
      successRate: Math.round((stats.success / stats.total) * 100)
    })).sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Helper: Group by trigger type
   */
  groupByTriggerType(runs) {
    const groups = new Map();
    runs.forEach(run => {
      const type = run.triggerType || 'unknown';
      if (!groups.has(type)) {
        groups.set(type, { total: 0, success: 0, failed: 0 });
      }
      const g = groups.get(type);
      g.total++;
      if (run.status === 'success') g.success++;
      else if (run.status === 'failed') g.failed++;
    });

    return Array.from(groups.entries()).map(([type, stats]) => ({
      type,
      total: stats.total,
      success: stats.success,
      failed: stats.failed,
      successRate: Math.round((stats.success / stats.total) * 100)
    }));
  }

  /**
   * Helper: Group by provider
   */
  groupByProvider(runs) {
    const groups = new Map();
    runs.forEach(run => {
      const provider = run.provider;
      if (!groups.has(provider)) {
        groups.set(provider, { total: 0, success: 0, failed: 0 });
      }
      const g = groups.get(provider);
      g.total++;
      if (run.status === 'success') g.success++;
      else if (run.status === 'failed') g.failed++;
    });

    return Array.from(groups.entries()).map(([provider, stats]) => ({
      provider,
      total: stats.total,
      success: stats.success,
      failed: stats.failed,
      successRate: Math.round((stats.success / stats.total) * 100)
    }));
  }

  /**
   * Helper: Extract error pattern
   */
  extractErrorPattern(message) {
    // Remove specific values to get general pattern
    return message
      .replace(/\d+\.\d+\.\d+\.\d+/g, 'IP')
      .replace(/[a-f0-9]{32,}/g, 'HASH')
      .replace(/\b\d+\b/g, 'N')
      .substring(0, 100);
  }

  /**
   * Helper: Get start date from range
   */
  getStartDate(timeRange) {
    const now = new Date();
    switch (timeRange) {
      case '24h':
        return new Date(now - 24 * 60 * 60 * 1000);
      case '7d':
        return new Date(now - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now - 30 * 24 * 60 * 60 * 1000);
      case '90d':
        return new Date(now - 90 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now - 7 * 24 * 60 * 60 * 1000);
    }
  }
}

module.exports = new CIPipelineMonitorService();
