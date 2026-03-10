/**
 * Azure DevOps Integration Client
 * Provides integration with Azure DevOps for pipelines, builds, and releases
 */

const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

class AzureDevOpsClient {
  constructor() {
    this.organization = process.env.AZURE_DEVOPS_ORG;
    this.project = process.env.AZURE_DEVOPS_PROJECT;
    this.baseUrl = `https://dev.azure.com/${this.organization}`;
    this.apiVersion = '7.0';
    this.token = process.env.AZURE_DEVOPS_TOKEN;
    this.pipelineId = process.env.AZURE_DEVOPS_PIPELINE_ID;
    
    this.client = null;
    if (this.token) {
      this.client = axios.create({
        baseURL: this.baseUrl,
        headers: {
          'Authorization': `Basic ${Buffer.from(`:${this.token}`).toString('base64')}`,
          'Content-Type': 'application/json'
        }
      });
    }
  }

  /**
   * Check if client is available
   */
  isAvailable() {
    return this.client !== null;
  }

  /**
   * Get authorization header
   */
  getAuthHeader() {
    if (!this.token) {
      throw new Error('Azure DevOps token not configured');
    }
    return {
      'Authorization': `Basic ${Buffer.from(`:${this.token}`).toString('base64')}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * List all pipelines
   */
  async listPipelines() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/pipelines?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      return response.data.value.map(p => ({
        id: p.id,
        name: p.name,
        folder: p.folder,
        url: p.url,
        revision: p.revision
      }));
    } catch (error) {
      console.error('Failed to list Azure pipelines:', error.message);
      throw error;
    }
  }

  /**
   * Get pipeline by ID
   */
  async getPipeline(pipelineId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/pipelines/${pipelineId}?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to get Azure pipeline:', error.message);
      throw error;
    }
  }

  /**
   * Trigger a pipeline run
   */
  async triggerPipeline(pipelineId, branch = 'main', parameters = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.project}/_apis/pipelines/${pipelineId}/runs?api-version=${this.apiVersion}`,
        {
          resources: {
            repositories: {
              self: {
                ref: `refs/heads/${branch}`
              }
            }
          },
          parameters: parameters
        },
        { headers: this.getAuthHeader() }
      );
      return {
        runId: response.data.id,
        name: response.data.name,
        state: response.data.state,
        url: response.data._links.web.href,
        startedAt: response.data.startTime
      };
    } catch (error) {
      console.error('Failed to trigger Azure pipeline:', error.message);
      throw error;
    }
  }

  /**
   * Get pipeline run status
   */
  async getPipelineRun(pipelineId, runId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/pipelines/${pipelineId}/runs/${runId}?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      return {
        id: response.data.id,
        name: response.data.name,
        state: response.data.state,
        result: response.data.result,
        url: response.data._links.web.href,
        startedAt: response.data.startTime,
        finishedAt: response.data.finishTime,
        duration: response.data.finishTime && response.data.startTime
          ? new Date(response.data.finishTime) - new Date(response.data.startTime)
          : null
      };
    } catch (error) {
      console.error('Failed to get Azure pipeline run:', error.message);
      throw error;
    }
  }

  /**
   * Get pipeline runs history
   */
  async getPipelineRuns(pipelineId, options = {}) {
    try {
      const { top = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/pipelines/${pipelineId}/runs?api-version=${this.apiVersion}&top=${top}`,
        { headers: this.getAuthHeader() }
      );
      return response.data.value.map(r => ({
        id: r.id,
        name: r.name,
        state: r.state,
        result: r.result,
        url: r._links?.web?.href,
        startedAt: r.startTime,
        finishedAt: r.finishTime,
        duration: r.finishTime && r.startTime
          ? new Date(r.finishTime) - new Date(r.startTime)
          : null
      }));
    } catch (error) {
      console.error('Failed to get Azure pipeline runs:', error.message);
      throw error;
    }
  }

  /**
   * Cancel a pipeline run
   */
  async cancelPipelineRun(pipelineId, runId) {
    try {
      const response = await axios.patch(
        `${this.baseUrl}/${this.project}/_apis/pipelines/${pipelineId}/runs/${runId}?api-version=${this.apiVersion}`,
        { state: 'cancelling' },
        { headers: this.getAuthHeader() }
      );
      return {
        id: response.data.id,
        state: response.data.state
      };
    } catch (error) {
      console.error('Failed to cancel Azure pipeline run:', error.message);
      throw error;
    }
  }

  /**
   * Get build list
   */
  async getBuilds(options = {}) {
    try {
      const { top = 10, status } = options;
      let url = `${this.baseUrl}/${this.project}/_apis/build/builds?api-version=${this.apiVersion}&top=${top}`;
      if (status) {
        url += `&status=${status}`;
      }
      const response = await axios.get(url, { headers: this.getAuthHeader() });
      return response.data.value.map(b => ({
        id: b.id,
        buildNumber: b.buildNumber,
        status: b.status,
        result: b.result,
        sourceBranch: b.sourceBranch,
        sourceCommit: b.sourceVersion,
        url: b._links?.web?.href,
        startedAt: b.startTime,
        finishedAt: b.finishTime,
        duration: b.finishTime && b.startTime
          ? new Date(b.finishTime) - new Date(b.startTime)
          : null
      }));
    } catch (error) {
      console.error('Failed to get Azure builds:', error.message);
      throw error;
    }
  }

  /**
   * Get build details
   */
  async getBuild(buildId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/build/builds/${buildId}?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      const b = response.data;
      return {
        id: b.id,
        buildNumber: b.buildNumber,
        status: b.status,
        result: b.result,
        sourceBranch: b.sourceBranch,
        sourceCommit: b.sourceVersion,
        url: b._links?.web?.href,
        startedAt: b.startTime,
        finishedAt: b.finishTime,
        duration: b.finishTime && b.startTime
          ? new Date(b.finishTime) - new Date(b.startTime)
          : null,
        definition: {
          id: b.definition?.id,
          name: b.definition?.name
        }
      };
    } catch (error) {
      console.error('Failed to get Azure build:', error.message);
      throw error;
    }
  }

  /**
   * Queue a new build
   */
  async queueBuild(definitionId, sourceBranch = 'main') {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.project}/_apis/build/builds?api-version=${this.apiVersion}`,
        {
          definition: { id: definitionId },
          sourceBranch: `refs/heads/${sourceBranch}`
        },
        { headers: this.getAuthHeader() }
      );
      return {
        id: response.data.id,
        buildNumber: response.data.buildNumber,
        status: response.data.status,
        url: response.data._links?.web?.href
      };
    } catch (error) {
      console.error('Failed to queue Azure build:', error.message);
      throw error;
    }
  }

  /**
   * Get release list
   */
  async getReleases(options = {}) {
    try {
      const { top = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/release/releases?api-version=7.0&top=${top}`,
        { headers: this.getAuthHeader() }
      );
      return response.data.value.map(r => ({
        id: r.id,
        name: r.name,
        status: r.status,
        url: r._links?.web?.href,
        createdAt: r.createdOn,
        modifiedAt: r.modifiedOn
      }));
    } catch (error) {
      console.error('Failed to get Azure releases:', error.message);
      throw error;
    }
  }

  /**
   * Get work items
   */
  async getWorkItems(query = '') {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.project}/_apis/wit/wiql?api-version=${this.apiVersion}`,
        { query },
        { headers: this.getAuthHeader() }
      );
      return response.data.workItems.map(w => ({
        id: w.id,
        url: w._links?.web?.href
      }));
    } catch (error) {
      console.error('Failed to get Azure work items:', error.message);
      throw error;
    }
  }

  /**
   * Get service connections
   */
  async getServiceConnections() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/serviceendpoint/endpoints?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      return response.data.value.map(s => ({
        id: s.id,
        name: s.name,
        type: s.type,
        url: s.url
      }));
    } catch (error) {
      console.error('Failed to get Azure service connections:', error.message);
      throw error;
    }
  }

  /**
   * Get project info
   */
  async getProjectInfo() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/_apis/projects/${this.project}?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      return {
        id: response.data.id,
        name: response.data.name,
        state: response.data.state,
        visibility: response.data.visibility,
        description: response.data.description
      };
    } catch (error) {
      console.error('Failed to get Azure project info:', error.message);
      throw error;
    }
  }

  /**
   * Get build definitions
   */
  async getBuildDefinitions() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${this.project}/_apis/build/definitions?api-version=${this.apiVersion}`,
        { headers: this.getAuthHeader() }
      );
      return response.data.value.map(d => ({
        id: d.id,
        name: d.name,
        queueStatus: d.queueStatus,
        type: d.type,
        url: d.url
      }));
    } catch (error) {
      console.error('Failed to get Azure build definitions:', error.message);
      throw error;
    }
  }
}

module.exports = new AzureDevOpsClient();
