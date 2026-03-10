/**
 * Integrations Index
 * Unified integration framework for enterprise DevOps tools
 */

const jenkinsClient = require('./jenkins.client');
const githubActionsService = require('../services/githubActions.service');
const azureDevOpsClient = require('./azureDevOps.client');
const bitbucketClient = require('./bitbucket.client');
const argocdClient = require('./argocd.client');
const terraformClient = require('./terraform.client');
const kubernetesClient = require('./kubernetes.client');
const n8nClient = require('./n8n.client');

class IntegrationFramework {
  constructor() {
    this.integrations = {
      jenkins: jenkinsClient,
      github: githubActionsService,
      azureDevOps: azureDevOpsClient,
      bitbucket: bitbucketClient,
      argocd: argocdClient,
      terraform: terraformClient,
      kubernetes: kubernetesClient,
      n8n: n8nClient
    };
  }

  /**
   * Get all available integrations
   */
  getAvailableIntegrations() {
    const available = [];
    for (const [name, client] of Object.entries(this.integrations)) {
      available.push({
        name,
        available: client.isAvailable?.() ?? true
      });
    }
    return available;
  }

  /**
   * Get integration by name
   */
  getIntegration(name) {
    return this.integrations[name] || null;
  }

  /**
   * Trigger build/job across integration
   */
  async triggerBuild(integrationName, project, params) {
    const integration = this.getIntegration(integrationName);
    
    if (!integration) {
      throw new Error(`Integration not found: ${integrationName}`);
    }

    switch (integrationName) {
      case 'jenkins':
        return await integration.triggerBuild(project, params);
      case 'github':
        // GitHub doesn't have a direct trigger, use workflow dispatch
        return await this.triggerGitHubWorkflow(project, params);
      default:
        throw new Error(`Trigger not supported for: ${integrationName}`);
    }
  }

  /**
   * Get build/job status
   */
  async getBuildStatus(integrationName, project, buildId) {
    const integration = this.getIntegration(integrationName);
    
    if (!integration) {
      throw new Error(`Integration not found: ${integrationName}`);
    }

    switch (integrationName) {
      case 'jenkins':
        return await integration.getBuildInfo(project, buildId);
      case 'github':
        return await integration.getWorkflowRun(
          project.split('/')[0], 
          project.split('/')[1], 
          buildId
        );
      default:
        throw new Error(`Get status not supported for: ${integrationName}`);
    }
  }

  /**
   * Get all builds/jobs
   */
  async getBuilds(integrationName, project, options = {}) {
    const integration = this.getIntegration(integrationName);
    
    if (!integration) {
      throw new Error(`Integration not found: ${integrationName}`);
    }

    switch (integrationName) {
      case 'jenkins':
        return await integration.getJobBuilds(project, options);
      case 'github':
        return await integration.getWorkflowRuns(
          project.split('/')[0], 
          project.split('/')[1], 
          options
        );
      default:
        throw new Error(`Get builds not supported for: ${integrationName}`);
    }
  }

  /**
   * Cancel build/job
   */
  async cancelBuild(integrationName, project, buildId) {
    const integration = this.getIntegration(integrationName);
    
    if (!integration) {
      throw new Error(`Integration not found: ${integrationName}`);
    }

    switch (integrationName) {
      case 'jenkins':
        return await integration.stopBuild(project, buildId);
      case 'github':
        return await integration.cancelWorkflowRun(
          project.split('/')[0], 
          project.split('/')[1], 
          buildId
        );
      default:
        throw new Error(`Cancel not supported for: ${integrationName}`);
    }
  }

  /**
   * Get queue status
   */
  async getQueueStatus(integrationName, project) {
    const integration = this.getIntegration(integrationName);
    
    if (!integration) {
      throw new Error(`Integration not found: ${integrationName}`);
    }

    switch (integrationName) {
      case 'jenkins':
        return await integration.getQueue();
      case 'github':
        return await integration.getQueueStatus(
          project.split('/')[0], 
          project.split('/')[1]
        );
      default:
        throw new Error(`Queue status not supported for: ${integrationName}`);
    }
  }
}

module.exports = new IntegrationFramework();
