/**
 * Retry Tool
 * Retries a failed CI/CD pipeline or job
 */

const pipelineService = require('../../services/pipeline.service');

module.exports = {
  name: 'retry_pipeline',
  description: 'Retry a failed CI/CD pipeline or job. Use this when a pipeline has failed and you want to attempt to run it again.',
  category: 'pipeline',
  requiresApproval: true,
  retryable: true,
  timeout: 60000,
  parameters: {
    type: 'object',
    properties: {
      pipelineId: {
        type: 'string',
        description: 'The ID of the pipeline to retry'
      },
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      branch: {
        type: 'string',
        description: 'The branch to retry (optional, defaults to current)'
      },
      reason: {
        type: 'string',
        description: 'Reason for retrying the pipeline'
      }
    },
    required: ['pipelineId', 'projectId']
  },

  /**
   * Execute the retry pipeline tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Retry result
   */
  async execute(params, context) {
    const { pipelineId, projectId, branch, reason } = params;
    
    console.log(`🔄 Retrying pipeline: ${pipelineId} for project: ${projectId}`);

    try {
      // Call the pipeline service to retry
      const result = await pipelineService.retryPipeline({
        pipelineId,
        projectId,
        branch,
        reason: reason || 'Retried via AI assistant',
        triggeredBy: context.userId || 'ai-assistant'
      });

      return {
        success: true,
        message: `Pipeline ${pipelineId} has been queued for retry`,
        newPipelineId: result.newPipelineId || pipelineId,
        status: 'queued',
        estimatedDuration: result.estimatedDuration || 'unknown'
      };
    } catch (error) {
      console.error('Retry pipeline error:', error);
      return {
        success: false,
        message: `Failed to retry pipeline: ${error.message}`,
        error: error.message
      };
    }
  }
};
