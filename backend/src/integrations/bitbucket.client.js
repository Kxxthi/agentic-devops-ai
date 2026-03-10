/**
 * Bitbucket Integration Client
 * Provides integration with Bitbucket Cloud for pipelines, repositories, and pull requests
 */

const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

class BitbucketClient {
  constructor() {
    this.workspace = process.env.BITBUCKET_WORKSPACE;
    this.repoSlug = process.env.BITBUCKET_REPO_SLUG;
    this.baseUrl = 'https://api.bitbucket.org/2.0';
    this.username = process.env.BITBUCKET_USERNAME;
    this.appPassword = process.env.BITBUCKET_APP_PASSWORD;
    
    this.client = null;
    if (this.username && this.appPassword) {
      this.client = axios.create({
        baseURL: this.baseUrl,
        auth: {
          username: this.username,
          password: this.appPassword
        },
        headers: {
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
   * Get auth header
   */
  getAuth() {
    if (!this.username || !this.appPassword) {
      throw new Error('Bitbucket credentials not configured');
    }
    return {
      username: this.username,
      password: this.appPassword
    };
  }

  /**
   * List repositories in workspace
   */
  async listRepositories(options = {}) {
    try {
      const { pagelen = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}`,
        {
          params: { pagelen },
          auth: this.getAuth()
        }
      );
      return response.data.values.map(r => ({
        uuid: r.uuid,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isPrivate: r.is_private,
        defaultBranch: r.mainbranch?.name,
        createdAt: r.created_on,
        updatedAt: r.updated_on,
        url: r.links.html.href
      }));
    } catch (error) {
      console.error('Failed to list Bitbucket repositories:', error.message);
      throw error;
    }
  }

  /**
   * Get repository info
   */
  async getRepository(repoSlug) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}`,
        { auth: this.getAuth() }
      );
      const r = response.data;
      return {
        uuid: r.uuid,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isPrivate: r.is_private,
        defaultBranch: r.mainbranch?.name,
        size: r.size,
        createdAt: r.created_on,
        updatedAt: r.updated_on,
        url: r.links.html.href
      };
    } catch (error) {
      console.error('Failed to get Bitbucket repository:', error.message);
      throw error;
    }
  }

  /**
   * List pipeline runs
   */
  async listPipelineRuns(repoSlug, options = {}) {
    try {
      const { pagelen = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pipelines`,
        {
          params: { pagelen },
          auth: this.getAuth()
        }
      );
      return response.data.values.map(p => ({
        uuid: p.uuid,
        buildNumber: p.build_number,
        state: p.state.name,
        result: p.state.result?.name,
        trigger: p.trigger?.type,
        branch: p.source?.branch,
        commit: p.source?.commit?.hash,
        createdAt: p.created_on,
        completedAt: p.completed_on,
        duration: p.completed_on && p.created_on
          ? new Date(p.completed_on) - new Date(p.created_on)
          : null
      }));
    } catch (error) {
      console.error('Failed to list Bitbucket pipelines:', error.message);
      throw error;
    }
  }

  /**
   * Get pipeline run details
   */
  async getPipelineRun(repoSlug, pipelineUuid) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pipelines/${pipelineUuid}`,
        { auth: this.getAuth() }
      );
      const p = response.data;
      return {
        uuid: p.uuid,
        buildNumber: p.build_number,
        state: p.state.name,
        result: p.state.result?.name,
        trigger: p.trigger?.type,
        branch: p.source?.branch,
        commit: p.source?.commit?.hash,
        createdAt: p.created_on,
        completedAt: p.completed_on,
        duration: p.completed_on && p.created_on
          ? new Date(p.completed_on) - new Date(p.created_on)
          : null,
        url: p.links.html.href
      };
    } catch (error) {
      console.error('Failed to get Bitbucket pipeline:', error.message);
      throw error;
    }
  }

  /**
   * Trigger a new pipeline run
   */
  async triggerPipeline(repoSlug, branch = 'main', variables = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pipelines`,
        {
          target: {
            ref: `refs/heads/${branch}`,
            type: 'pipeline_ref'
          },
          variables: Object.entries(variables).map(([key, value]) => ({
            key,
            value,
            type: 'string'
          }))
        },
        { auth: this.getAuth() }
      );
      const p = response.data;
      return {
        uuid: p.uuid,
        buildNumber: p.build_number,
        state: p.state.name,
        branch,
        url: p.links.html.href
      };
    } catch (error) {
      console.error('Failed to trigger Bitbucket pipeline:', error.message);
      throw error;
    }
  }

  /**
   * Stop a pipeline run
   */
  async stopPipeline(repoSlug, pipelineUuid) {
    try {
      await axios.post(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pipelines/${pipelineUuid}/stop`,
        {},
        { auth: this.getAuth() }
      );
      return { success: true };
    } catch (error) {
      console.error('Failed to stop Bitbucket pipeline:', error.message);
      throw error;
    }
  }

  /**
   * Get pipeline steps
   */
  async getPipelineSteps(repoSlug, pipelineUuid) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pipelines/${pipelineUuid}/steps`,
        { auth: this.getAuth() }
      );
      return response.data.values.map(s => ({
        uuid: s.uuid,
        name: s.name,
        state: s.state.name,
        result: s.state.result?.name,
        startedAt: s.started_on,
        completedAt: s.completed_on,
        duration: s.completed_on && s.started_on
          ? new Date(s.completed_on) - new Date(s.started_on)
          : null,
        logUrl: s.links?.log?.href
      }));
    } catch (error) {
      console.error('Failed to get Bitbucket pipeline steps:', error.message);
      throw error;
    }
  }

  /**
   * List pull requests
   */
  async listPullRequests(repoSlug, options = {}) {
    try {
      const { state = 'OPEN', pagelen = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pullrequests`,
        {
          params: { state, pagelen },
          auth: this.getAuth() }
      );
      return response.data.values.map(pr => ({
        id: pr.id,
        title: pr.title,
        description: pr.description,
        state: pr.state,
        author: pr.author?.display_name,
        sourceBranch: pr.source?.branch,
        destinationBranch: pr.destination?.branch,
        createdAt: pr.created_on,
        updatedAt: pr.updated_on,
        url: pr.links.html.href
      }));
    } catch (error) {
      console.error('Failed to list Bitbucket pull requests:', error.message);
      throw error;
    }
  }

  /**
   * Get pull request details
   */
  async getPullRequest(repoSlug, prId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pullrequests/${prId}`,
        { auth: this.getAuth() }
      );
      const pr = response.data;
      return {
        id: pr.id,
        title: pr.title,
        description: pr.description,
        state: pr.state,
        author: pr.author?.display_name,
        authorUuid: pr.author?.uuid,
        sourceBranch: pr.source?.branch,
        destinationBranch: pr.destination?.branch,
        mergeCommit: pr.merge_commit?.hash,
        createdAt: pr.created_on,
        updatedAt: pr.updated_on,
        closedAt: pr.closed_on,
        url: pr.links.html.href
      };
    } catch (error) {
      console.error('Failed to get Bitbucket pull request:', error.message);
      throw error;
    }
  }

  /**
   * Create a pull request
   */
  async createPullRequest(repoSlug, title, sourceBranch, destinationBranch = 'main', description = '') {
    try {
      const response = await axios.post(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/pullrequests`,
        {
          title,
          description,
          source: {
            branch: {
              name: sourceBranch
            }
          },
          destination: {
            branch: {
              name: destinationBranch
            }
          }
        },
        { auth: this.getAuth() }
      );
      const pr = response.data;
      return {
        id: pr.id,
        title: pr.title,
        state: pr.state,
        url: pr.links.html.href
      };
    } catch (error) {
      console.error('Failed to create Bitbucket pull request:', error.message);
      throw error;
    }
  }

  /**
   * List commits
   */
  async listCommits(repoSlug, options = {}) {
    try {
      const { branch = 'main', pagelen = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/commits/${branch}`,
        {
          params: { pagelen },
          auth: this.getAuth() }
      );
      return response.data.values.map(c => ({
        hash: c.hash,
        message: c.message,
        author: c.author?.raw,
        date: c.date,
        url: c.links.html.href
      }));
    } catch (error) {
      console.error('Failed to list Bitbucket commits:', error.message);
      throw error;
    }
  }

  /**
   * List branches
   */
  async listBranches(repoSlug, options = {}) {
    try {
      const { pagelen = 10 } = options;
      const response = await axios.get(
        `${this.baseUrl}/repositories/${this.workspace}/${repoSlug}/refs/branches`,
        {
          params: { pagelen },
          auth: this.getAuth() }
      );
      return response.data.values.map(b => ({
        name: b.name,
        target: b.target?.hash,
        date: b.target?.date
      }));
    } catch (error) {
      console.error('Failed to list Bitbucket branches:', error.message);
      throw error;
    }
  }

  /**
   * Get workspace info
   */
  async getWorkspaceInfo() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/workspaces/${this.workspace}`,
        { auth: this.getAuth() }
      );
      const w = response.data;
      return {
        uuid: w.uuid,
        slug: w.slug,
        name: w.name,
        type: w.type,
        createdAt: w.created_on
      };
    } catch (error) {
      console.error('Failed to get Bitbucket workspace:', error.message);
      throw error;
    }
  }
}

module.exports = new BitbucketClient();
