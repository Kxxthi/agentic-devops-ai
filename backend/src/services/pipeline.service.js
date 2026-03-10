/**
 * Pipeline Service
 * Manages CI/CD pipeline operations
 */

const config = require("../config");
const { v4: uuidv4 } = require("uuid");

class PipelineService {
  constructor() {
    this.pipelines = new Map();
  }

  /**
   * Create a new pipeline run
   */
  async createRun(pipelineData) {
    const run = {
      id: uuidv4(),
      status: "pending",
      createdAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      duration: null,
      stages: [],
      logs: [],
      error: null,
      ...pipelineData,
    };

    this.pipelines.set(run.id, run);
    return run;
  }

  /**
   * Get pipeline run by ID
   */
  async getRun(runId) {
    return this.pipelines.get(runId) || null;
  }

  /**
   * Get all pipeline runs
   */
  async getAllRuns(filters = {}) {
    let runs = Array.from(this.pipelines.values());

    // Apply filters
    if (filters.status) {
      runs = runs.filter((r) => r.status === filters.status);
    }

    if (filters.limit) {
      runs = runs.slice(0, filters.limit);
    }

    return runs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  /**
   * Update pipeline run status
   */
  async updateRunStatus(runId, status, error = null) {
    const run = this.pipelines.get(runId);
    if (!run) {
      throw new Error("Pipeline run not found");
    }

    run.status = status;
    run.error = error;

    if (status === "running" && !run.startedAt) {
      run.startedAt = new Date().toISOString();
    }

    if (["success", "failed", "cancelled"].includes(status)) {
      run.completedAt = new Date().toISOString();
      run.duration = new Date(run.completedAt) - new Date(run.startedAt || run.createdAt);
    }

    this.pipelines.set(runId, run);
    return run;
  }

  /**
   * Add log to pipeline run
   */
  async addLog(runId, log) {
    const run = this.pipelines.get(runId);
    if (!run) {
      throw new Error("Pipeline run not found");
    }

    run.logs.push({
      timestamp: new Date().toISOString(),
      message: log,
    });

    this.pipelines.set(runId, run);
    return run;
  }

  /**
   * Add stage to pipeline run
   */
  async addStage(runId, stage) {
    const run = this.pipelines.get(runId);
    if (!run) {
      throw new Error("Pipeline run not found");
    }

    run.stages.push({
      id: uuidv4(),
      name: stage.name,
      status: "pending",
      startedAt: null,
      completedAt: null,
      logs: [],
      ...stage,
    });

    this.pipelines.set(runId, run);
    return run;
  }

  /**
   * Update stage status
   */
  async updateStageStatus(runId, stageId, status) {
    const run = this.pipelines.get(runId);
    if (!run) {
      throw new Error("Pipeline run not found");
    }

    const stage = run.stages.find((s) => s.id === stageId);
    if (!stage) {
      throw new Error("Stage not found");
    }

    stage.status = status;

    if (status === "running" && !stage.startedAt) {
      stage.startedAt = new Date().toISOString();
    }

    if (["success", "failed", "skipped"].includes(status)) {
      stage.completedAt = new Date().toISOString();
    }

    this.pipelines.set(runId, run);
    return run;
  }

  /**
   * Cancel pipeline run
   */
  async cancelRun(runId) {
    return this.updateRunStatus(runId, "cancelled");
  }

  /**
   * Retry failed pipeline run
   */
  async retryRun(runId) {
    const run = this.pipelines.get(runId);
    if (!run) {
      throw new Error("Pipeline run not found");
    }

    if (run.status !== "failed") {
      throw new Error("Can only retry failed runs");
    }

    // Create new run with same data
    const newRun = await this.createRun({
      ...run,
      retryOf: runId,
      status: "pending",
    });

    return newRun;
  }

  /**
   * Get pipeline statistics
   */
  async getStats() {
    const runs = Array.from(this.pipelines.values());
    const total = runs.length;
    const success = runs.filter((r) => r.status === "success").length;
    const failed = runs.filter((r) => r.status === "failed").length;
    const running = runs.filter((r) => r.status === "running").length;
    const pending = runs.filter((r) => r.status === "pending").length;

    return {
      total,
      success,
      failed,
      running,
      pending,
      successRate: total > 0 ? (success / total) * 100 : 0,
    };
  }

  /**
   * Clear all pipeline runs
   */
  clear() {
    this.pipelines.clear();
  }
}

// Export singleton instance
module.exports = new PipelineService();
