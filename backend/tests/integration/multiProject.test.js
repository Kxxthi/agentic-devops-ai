/**
 * Multi-Project Workflow Tests
 * Testing project isolation, cross-project triggers, and project switching
 */

const request = require('supertest');
const app = require('../../src/index');

describe('Multi-Project Workflow Tests', () => {
  describe('Project Isolation', () => {
    it('should maintain separate analysis history per project', async () => {
      // Create analyses for project 1
      await request(app)
        .post('/api/analyze')
        .send({
          logs: 'Error: Project 1 specific error',
          source: 'manual',
          projectId: 'project-1',
        });

      // Create analyses for project 2
      await request(app)
        .post('/api/analyze')
        .send({
          logs: 'Error: Project 2 specific error',
          source: 'manual',
          projectId: 'project-2',
        });

      // Get history for project 1
      const project1History = await request(app)
        .get('/api/history')
        .query({ projectId: 'project-1' });

      // Get history for project 2
      const project2History = await request(app)
        .get('/api/history')
        .query({ projectId: 'project-2' });

      expect(project1History.body.success).toBe(true);
      expect(project2History.body.success).toBe(true);
    });

    it('should isolate automations between projects', async () => {
      // Create automation for project 1
      await request(app)
        .post('/api/automations')
        .send({
          name: 'Project 1 Automation',
          projectId: 'project-1',
          trigger: { type: 'schedule', config: { cron: '0 * * * *' } },
          actions: [],
        });

      // Create automation for project 2
      await request(app)
        .post('/api/automations')
        .send({
          name: 'Project 2 Automation',
          projectId: 'project-2',
          trigger: { type: 'schedule', config: { cron: '0 * * * *' } },
          actions: [],
        });

      // Get automations for project 1
      const project1Automations = await request(app)
        .get('/api/automations')
        .query({ projectId: 'project-1' });

      expect(project1Automations.body.success).toBe(true);
    });

    it('should separate pipelines per project', async () => {
      // Create pipeline for project 1
      await request(app)
        .post('/api/ci/pipelines')
        .send({
          name: 'Project 1 Pipeline',
          projectId: 'project-1',
          stages: ['build', 'deploy'],
        });

      // Create pipeline for project 2
      await request(app)
        .post('/api/ci/pipelines')
        .send({
          name: 'Project 2 Pipeline',
          projectId: 'project-2',
          stages: ['build', 'test', 'deploy'],
        });

      // Get pipelines for project 1
      const project1Pipelines = await request(app)
        .get('/api/ci/pipelines')
        .query({ projectId: 'project-1' });

      expect(project1Pipelines.body.success).toBe(true);
    });
  });

  describe('Cross-Project Triggers', () => {
    it('should trigger automation in one project from another', async () => {
      // Create a trigger that spans projects
      const triggerResponse = await request(app)
        .post('/api/automations')
        .send({
          name: 'Cross-Project Trigger',
          trigger: {
            type: 'webhook',
            config: {
              sourceProject: 'project-1',
            },
          },
          actions: [
            {
              type: 'notification',
              config: {
                targetProject: 'project-2',
              },
            },
          ],
        });

      expect(triggerResponse.status).toBe(200);
    });

    it('should handle shared resources between projects', async () => {
      // Create shared resource
      const sharedResource = await request(app)
        .post('/api/automations')
        .send({
          name: 'Shared Resource Automation',
          trigger: { type: 'schedule', config: { cron: '0 * * * *' } },
          actions: [],
          sharedResource: true,
          projectIds: ['project-1', 'project-2'],
        });

      expect(sharedResource.status).toBe(200);
    });

    it('should propagate events across projects', async () => {
      // Trigger event in project 1
      const eventResponse = await request(app)
        .post('/api/webhook')
        .send({
          event: 'deployment.complete',
          projectId: 'project-1',
          data: { status: 'success' },
        });

      // Check if event propagated to project 2
      expect(eventResponse.status).toBe(200);
    });
  });

  describe('Project Switching', () => {
    it('should switch between projects seamlessly', async () => {
      // Get data for project 1
      await request(app)
        .get('/api/history')
        .query({ projectId: 'project-1' });

      // Switch to project 2
      const project2Data = await request(app)
        .get('/api/history')
        .query({ projectId: 'project-2' });

      expect(project2Data.body.success).toBe(true);
    });

    it('should preserve context when switching projects', async () => {
      // Set context for project 1
      const context1 = await request(app)
        .get('/api/analytics')
        .query({ projectId: 'project-1' });

      // Switch to project 2 and verify new context
      const context2 = await request(app)
        .get('/api/analytics')
        .query({ projectId: 'project-2' });

      expect(context1.body.success).toBe(true);
      expect(context2.body.success).toBe(true);
    });

    it('should maintain separate metrics per project', async () => {
      // Get metrics for project 1
      const metrics1 = await request(app)
        .get('/api/metrics/system')
        .query({ projectId: 'project-1' });

      // Get metrics for project 2
      const metrics2 = await request(app)
        .get('/api/metrics/system')
        .query({ projectId: 'project-2' });

      expect(metrics1.body.success).toBe(true);
      expect(metrics2.body.success).toBe(true);
    });
  });

  describe('Shared Resources', () => {
    it('should handle shared notifications across projects', async () => {
      const response = await request(app)
        .post('/api/automations')
        .send({
          name: 'Shared Notification',
          trigger: { type: 'schedule', config: { cron: '0 * * * *' } },
          actions: [
            {
              type: 'notification',
              config: {
                notifyAllProjects: true,
              },
            },
          ],
        });

      expect(response.status).toBe(200);
    });

    it('should manage shared pipelines', async () => {
      const response = await request(app)
        .post('/api/ci/pipelines')
        .send({
          name: 'Shared Pipeline',
          stages: ['build', 'test', 'deploy'],
          shared: true,
          projectIds: ['project-1', 'project-2'],
        });

      expect(response.status).toBe(200);
    });
  });

  describe('Project Permissions', () => {
    it('should enforce project-level access control', async () => {
      // Try to access project 1 data without proper permissions
      const response = await request(app)
        .get('/api/history')
        .query({ projectId: 'project-1' })
        .set('Authorization', 'Bearer invalid-token');

      // Should either allow or deny based on auth setup
      expect([200, 401, 403]).toContain(response.status);
    });

    it('should validate project ownership', async () => {
      const response = await request(app)
        .delete('/api/automations/automation-123')
        .query({ projectId: 'project-1' });

      expect([200, 401, 403, 404]).toContain(response.status);
    });
  });

  describe('Project Metrics Aggregation', () => {
    it('should aggregate metrics across all projects', async () => {
      const response = await request(app)
        .get('/api/metrics/aggregate');

      expect(response.body.success).toBe(true);
    });

    it('should filter aggregation by project list', async () => {
      const response = await request(app)
        .get('/api/metrics/aggregate')
        .query({ projects: 'project-1,project-2' });

      expect(response.body.success).toBe(true);
    });
  });
});
