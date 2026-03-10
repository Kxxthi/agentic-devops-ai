/**
 * Pipeline Service Tests
 */

const pipelineService = require('../../src/services/pipeline.service');

describe('Pipeline Service Tests', () => {
  beforeEach(() => {
    // Clear all pipelines before each test
    pipelineService.clear();
  });

  describe('createRun', () => {
    it('should create a new pipeline run', async () => {
      const run = await pipelineService.createRun({
        name: 'Test Pipeline',
        stages: ['build', 'test', 'deploy'],
      });

      expect(run).toBeDefined();
      expect(run.id).toBeDefined();
      expect(run.status).toBe('pending');
      expect(run.name).toBe('Test Pipeline');
    });
  });

  describe('getRun', () => {
    it('should return pipeline run by ID', async () => {
      const created = await pipelineService.createRun({ name: 'Test' });
      const result = await pipelineService.getRun(created.id);

      expect(result).toBeDefined();
      expect(result.id).toBe(created.id);
    });

    it('should return null for non-existent run', async () => {
      const result = await pipelineService.getRun('non-existent-id');
      expect(result).toBeNull();
    });
  });

  describe('getAllRuns', () => {
    it('should return all pipeline runs', async () => {
      await pipelineService.createRun({ name: 'Pipeline 1' });
      await pipelineService.createRun({ name: 'Pipeline 2' });

      const runs = await pipelineService.getAllRuns();
      expect(runs.length).toBe(2);
    });

    it('should filter by status', async () => {
      const run1 = await pipelineService.createRun({ name: 'Pipeline 1' });
      await pipelineService.updateRunStatus(run1.id, 'running');
      await pipelineService.createRun({ name: 'Pipeline 2' });

      const running = await pipelineService.getAllRuns({ status: 'running' });
      expect(running.length).toBe(1);
    });
  });

  describe('updateRunStatus', () => {
    it('should update pipeline run status', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });
      const updated = await pipelineService.updateRunStatus(run.id, 'running');

      expect(updated.status).toBe('running');
      expect(updated.startedAt).toBeDefined();
    });

    it('should set completedAt when finished', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });
      await pipelineService.updateRunStatus(run.id, 'running');
      const completed = await pipelineService.updateRunStatus(run.id, 'success');

      expect(completed.status).toBe('success');
      expect(completed.completedAt).toBeDefined();
    });
  });

  describe('cancelRun', () => {
    it('should cancel running pipeline', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });
      await pipelineService.updateRunStatus(run.id, 'running');
      const cancelled = await pipelineService.cancelRun(run.id);

      expect(cancelled.status).toBe('cancelled');
    });
  });

  describe('retryRun', () => {
    it('should retry failed pipeline', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });
      await pipelineService.updateRunStatus(run.id, 'failed');

      const retry = await pipelineService.retryRun(run.id);
      expect(retry.status).toBe('pending');
      expect(retry.retryOf).toBe(run.id);
    });

    it('should throw error for non-failed run', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });

      await expect(pipelineService.retryRun(run.id)).rejects.toThrow('Can only retry failed runs');
    });
  });

  describe('getStats', () => {
    it('should return pipeline statistics', async () => {
      await pipelineService.createRun({ name: 'Pipeline 1' });
      const run2 = await pipelineService.createRun({ name: 'Pipeline 2' });
      await pipelineService.updateRunStatus(run2.id, 'failed');
      const run3 = await pipelineService.createRun({ name: 'Pipeline 3' });
      await pipelineService.updateRunStatus(run3.id, 'running');

      const stats = await pipelineService.getStats();
      expect(stats.total).toBe(3);
      expect(stats.failed).toBe(1);
      expect(stats.running).toBe(1);
      expect(stats.pending).toBe(1);
    });
  });

  describe('addLog', () => {
    it('should add log to pipeline run', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });
      const updated = await pipelineService.addLog(run.id, 'Test log message');

      expect(updated.logs.length).toBe(1);
      expect(updated.logs[0].message).toBe('Test log message');
    });
  });

  describe('addStage', () => {
    it('should add stage to pipeline run', async () => {
      const run = await pipelineService.createRun({ name: 'Test' });
      const updated = await pipelineService.addStage(run.id, { name: 'build' });

      expect(updated.stages.length).toBe(1);
      expect(updated.stages[0].name).toBe('build');
    });
  });
});
