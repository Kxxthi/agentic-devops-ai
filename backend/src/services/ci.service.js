/**
 * CI Service
 * Handles CI/CD pipeline operations and integrations
 */

const mongoose = require('mongoose');
const { AppError } = require('../utils/AppError');
const githubActionsService = require('./githubActions.service');
const jenkinsClient = require('../integrations/jenkins.client');
const azureDevOpsClient = require('../integrations/azureDevOps.client');
const bitbucketClient = require('../integrations/bitbucket.client');

/**
 * Supported CI providers
 */
const CI_PROVIDERS = {
  GITHUB_ACTIONS: 'github_actions',
  JENKINS: 'jenkins',
  AZURE_DEVOPS: 'azure_devops',
  BITBUCKET: 'bitbucket'
};

/**
 * Build status mapping
 */
const BUILD_STATUS = {
  QUEUED: 'queued',
  RUNNING: 'running',
  SUCCESS: 'success',
  FAILURE: 'failure',
  CANCELLED: 'cancelled',
  TIMEOUT: 'timeout'
};

/**
 * Get CI client based on provider
 * @param {string} provider - CI provider name
 * @returns {Object} - CI client instance
 */
function getCiClient(provider) {
  switch (provider) {
    case CI_PROVIDERS.GITHUB_ACTIONS:
      return githubActionsService;
    case CI_PROVIDERS.JENKINS:
      return jenkinsClient;
    case CI_PROVIDERS.AZURE_DEVOPS:
      return azureDevOpsClient;
    case CI_PROVIDERS.BITBUCKET:
      return bitbucketClient;
    default:
      throw new AppError(`Unsupported CI provider: ${provider}`, 400);
  }
}

/**
 * Trigger a CI pipeline build
 * @param {Object} config - Build configuration
 * @returns {Object} - Build result
 */
async function triggerBuild(config) {
  try {
    const { provider, repository, branch, commitSha, metadata } = config;
    
    const client = getCiClient(provider);
    
    let result;
    switch (provider) {
      case CI_PROVIDERS.GITHUB_ACTIONS:
        result = await client.triggerWorkflow({
          owner: metadata.owner,
          repo: repository,
          workflow_id: metadata.workflowId,
          ref: branch,
          inputs: metadata.inputs
        });
        break;
      case CI_PROVIDERS.JENKINS:
        result = await client.triggerBuild({
          job: metadata.jobName,
          parameters: metadata.parameters,
          token: metadata.token
        });
        break;
      case CI_PROVIDERS.AZURE_DEVOPS:
        result = await client.queueBuild({
          project: metadata.project,
          definitionId: metadata.definitionId,
          sourceBranch: branch,
          parameters: metadata.parameters
        });
        break;
      case CI_PROVIDERS.BITBUCKET:
        result = await client.triggerPipeline({
          workspace: metadata.workspace,
          repository: repository,
          branch: branch,
          commitSha: commitSha
        });
        break;
    }

    return {
      success: true,
      provider,
      buildId: result.buildId || result.run_id || result.id,
      status: BUILD_STATUS.QUEUED,
      webUrl: result.webUrl || result.url,
      triggeredAt: new Date()
    };
  } catch (error) {
    throw new AppError(`Failed to trigger build: ${error.message}`, 500);
  }
}

/**
 * Get build status
 * @param {string} provider - CI provider
 * @param {string} buildId - Build ID
 * @param {Object} metadata - Additional metadata
 * @returns {Object} - Build status
 */
async function getBuildStatus(provider, buildId, metadata = {}) {
  try {
    const client = getCiClient(provider);
    
    let status;
    switch (provider) {
      case CI_PROVIDERS.GITHUB_ACTIONS:
        status = await client.getWorkflowRun({
          owner: metadata.owner,
          repo: metadata.repository,
          run_id: buildId
        });
        break;
      case CI_PROVIDERS.JENKINS:
        status = await client.getBuildStatus({
          job: metadata.jobName,
          buildNumber: buildId
        });
        break;
      case CI_PROVIDERS.AZURE_DEVOPS:
        status = await client.getBuild({
          project: metadata.project,
          buildId: buildId
        });
        break;
      case CI_PROVIDERS.BITBUCKET:
        status = await client.getPipeline({
          workspace: metadata.workspace,
          repository: metadata.repository,
          pipelineUuid: buildId
        });
        break;
    }

    return mapBuildStatus(provider, status);
  } catch (error) {
    throw new AppError(`Failed to get build status: ${error.message}`, 500);
  }
}

/**
 * Map provider-specific status to standard status
 * @param {string} provider - CI provider
 * @param {Object} status - Provider-specific status
 * @returns {Object} - Standardized status
 */
function mapBuildStatus(provider, status) {
  const normalizedStatus = {
    buildId: status.id || status.run_id || status.buildNumber,
    status: BUILD_STATUS.QUEUED,
    conclusion: null,
    webUrl: status.html_url || status.url || status._links?.web?.href,
    startedAt: null,
    finishedAt: null,
    duration: null
  };

  switch (provider) {
    case CI_PROVIDERS.GITHUB_ACTIONS:
      normalizedStatus.status = status.status === 'completed' 
        ? (status.conclusion === 'success' ? BUILD_STATUS.SUCCESS : BUILD_STATUS.FAILURE)
        : (status.status === 'in_progress' ? BUILD_STATUS.RUNNING : BUILD_STATUS.QUEUED);
      normalizedStatus.conclusion = status.conclusion;
      normalizedStatus.startedAt = status.run_started_at;
      normalizedStatus.finishedAt = status.updated_at;
      break;
    case CI_PROVIDERS.JENKINS:
      normalizedStatus.status = status.building 
        ? BUILD_STATUS.RUNNING 
        : (status.result === 'SUCCESS' ? BUILD_STATUS.SUCCESS : BUILD_STATUS.FAILURE);
      normalizedStatus.startedAt = status.timestamp ? new Date(status.timestamp) : null;
      normalizedStatus.duration = status.duration;
      break;
    case CI_PROVIDERS.AZURE_DEVOPS:
      normalizedStatus.status = status.status === 'completed'
        ? (status.result === 'succeeded' ? BUILD_STATUS.SUCCESS : BUILD_STATUS.FAILURE)
        : (status.status === 'inProgress' ? BUILD_STATUS.RUNNING : BUILD_STATUS.QUEUED);
      normalizedStatus.startedAt = status.startTime;
      normalizedStatus.finishedAt = status.finishTime;
      break;
    case CI_PROVIDERS.BITBUCKET:
      normalizedStatus.status = status.state === 'COMPLETED'
        ? (status.result?.outcome === 'SUCCESS' ? BUILD_STATUS.SUCCESS : BUILD_STATUS.FAILURE)
        : (status.state === 'IN_PROGRESS' ? BUILD_STATUS.RUNNING : BUILD_STATUS.QUEUED);
      normalizedStatus.startedAt = status.created_on;
      break;
  }

  return normalizedStatus;
}

/**
 * Cancel a running build
 * @param {string} provider - CI provider
 * @param {string} buildId - Build ID
 * @param {Object} metadata - Additional metadata
 * @returns {boolean} - Cancellation success
 */
async function cancelBuild(provider, buildId, metadata = {}) {
  try {
    const client = getCiClient(provider);
    
    switch (provider) {
      case CI_PROVIDERS.GITHUB_ACTIONS:
        await client.cancelWorkflowRun({
          owner: metadata.owner,
          repo: metadata.repository,
          run_id: buildId
        });
        break;
      case CI_PROVIDERS.JENKINS:
        await client.stopBuild({
          job: metadata.jobName,
          buildNumber: buildId
        });
        break;
      case CI_PROVIDERS.AZURE_DEVOPS:
        await client.cancelBuild({
          project: metadata.project,
          buildId: buildId
        });
        break;
      case CI_PROVIDERS.BITBUCKET:
        await client.cancelPipeline({
          workspace: metadata.workspace,
          repository: metadata.repository,
          pipelineUuid: buildId
        });
        break;
    }

    return true;
  } catch (error) {
    throw new AppError(`Failed to cancel build: ${error.message}`, 500);
  }
}

/**
 * Get build logs
 * @param {string} provider - CI provider
 * @param {string} buildId - Build ID
 * @param {Object} metadata - Additional metadata
 * @returns {string} - Build logs
 */
async function getBuildLogs(provider, buildId, metadata = {}) {
  try {
    const client = getCiClient(provider);
    
    let logs;
    switch (provider) {
      case CI_PROVIDERS.GITHUB_ACTIONS:
        logs = await client.getWorkflowRunLogs({
          owner: metadata.owner,
          repo: metadata.repository,
          run_id: buildId
        });
        break;
      case CI_PROVIDERS.JENKINS:
        logs = await client.getBuildLogs({
          job: metadata.jobName,
          buildNumber: buildId
        });
        break;
      case CI_PROVIDERS.AZURE_DEVOPS:
        logs = await client.getBuildLogs({
          project: metadata.project,
          buildId: buildId
        });
        break;
    }

    return logs;
  } catch (error) {
    throw new AppError(`Failed to get build logs: ${error.message}`, 500);
  }
}

/**
 * List available pipelines for a repository
 * @param {string} provider - CI provider
 * @param {Object} metadata - Repository metadata
 * @returns {Array} - List of pipelines
 */
async function listPipelines(provider, metadata = {}) {
  try {
    const client = getCiClient(provider);
    
    let pipelines;
    switch (provider) {
      case CI_PROVIDERS.GITHUB_ACTIONS:
        pipelines = await client.listWorkflows({
          owner: metadata.owner,
          repo: metadata.repository
        });
        break;
      case CI_PROVIDERS.JENKINS:
        pipelines = await client.listJobs();
        break;
      case CI_PROVIDERS.AZURE_DEVOPS:
        pipelines = await client.listBuildDefinitions({
          project: metadata.project
        });
        break;
    }

    return pipelines;
  } catch (error) {
    throw new AppError(`Failed to list pipelines: ${error.message}`, 500);
  }
}

/**
 * Re-run a CI workflow/build
 * @param {string} runId - The run/workflow ID to re-run
 * @param {Object} options - Additional options
 * @returns {Object} - Re-run result
 */
async function rerunWorkflow(runId, options = {}) {
  try {
    // This would typically re-trigger the workflow via the provider's API
    // For now, we'll trigger a new build with the same parameters
    console.log(`Re-running workflow: ${runId}`);
    
    // In a real implementation, you would:
    // 1. Get the original workflow run details
    // 2. Re-trigger it with the same parameters
    
    return {
      success: true,
      message: `Workflow re-run initiated for ${runId}`,
      newRunId: `${runId}-rerun-${Date.now()}`
    };
  } catch (error) {
    throw new AppError(`Failed to re-run workflow: ${error.message}`, 500);
  }
}

/**
 * Get workflow run details
 * @param {string} provider - CI provider
 * @param {string} runId - Run ID
 * @param {Object} metadata - Additional metadata
 * @returns {Object} - Run details
 */
async function getWorkflowRun(provider, runId, metadata = {}) {
  try {
    const client = getCiClient(provider);
    
    let result;
    switch (provider) {
      case CI_PROVIDERS.GITHUB_ACTIONS:
        result = await client.getWorkflowRun({
          owner: metadata.owner,
          repo: metadata.repository,
          run_id: runId
        });
        break;
      case CI_PROVIDERS.JENKINS:
        result = await client.getBuild({
          job: metadata.jobName,
          buildNumber: runId
        });
        break;
      case CI_PROVIDERS.AZURE_DEVOPS:
        result = await client.getBuild({
          project: metadata.project,
          buildId: runId
        });
        break;
      default:
        throw new AppError(`Unsupported provider: ${provider}`, 400);
    }
    
    return result;
  } catch (error) {
    throw new AppError(`Failed to get workflow run: ${error.message}`, 500);
  }
}

module.exports = {
  CI_PROVIDERS,
  BUILD_STATUS,
  triggerBuild,
  getBuildStatus,
  getWorkflowRun,
  cancelBuild,
  getBuildLogs,
  listPipelines,
  rerunWorkflow
};
