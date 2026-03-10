/**
 * Jenkins Integration Client
 * Provides integration with Jenkins CI/CD
 */

const axios = require('axios');
const config = require('../config');

class JenkinsClient {
  constructor() {
    this.client = null;
    this.initializeClient();
  }

  initializeClient() {
    if (config.integrations?.jenkins?.url) {
      this.client = axios.create({
        baseURL: config.integrations.jenkins.url,
        auth: {
          username: config.integrations.jenkins.username,
          password: config.integrations.jenkins.apiToken
        },
        timeout: 30000
      });
    }
  }

  /**
   * Get Jenkins server info
   */
  async getServerInfo() {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    try {
      const response = await this.client.get('/api/json');
      return response.data;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get Jenkins info: ${error.message}`);
    }
  }

  /**
   * Get all jobs
   */
  async getJobs() {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    try {
      const response = await this.client.get('/api/json?tree=jobs[name,url,color,lastBuild[number,result,building]]');
      return response.data.jobs;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get jobs: ${error.message}`);
    }
  }

  /**
   * Get job info
   */
  async getJobInfo(jobName) {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    try {
      const encodedName = encodeURIComponent(jobName);
      const response = await this.client.get(`/job/${encodedName}/api/json`);
      return response.data;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get job info: ${error.message}`);
    }
  }

  /**
   * Get job builds
   */
  async getJobBuilds(jobName, options = {}) {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    const { limit = 10 } = options;
    const encodedName = encodeURIComponent(jobName);

    try {
      const response = await this.client.get(
        `/job/${encodedName}/api/json?tree=builds[number,result,building,duration,timestamp,changeSets[items[msg,author[fullName]]]]{${limit}}`
      );
      return response.data.builds;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get builds: ${error.message}`);
    }
  }

  /**
   * Trigger a build
   */
  async triggerBuild(jobName, parameters = {}) {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    const encodedName = encodeURIComponent(jobName);

    try {
      // Check if parameterized build
      if (Object.keys(parameters).length > 0) {
        const response = await this.client.post(
          `/job/${encodedName}/buildWithParameters`,
          null,
          { params: parameters }
        );
        return { success: true, queueId: response.headers.location };
      } else {
        const response = await this.client.post(`/job/${encodedName}/build`);
        return { success: true, queueId: response.headers.location };
      }
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to trigger build: ${error.message}`);
    }
  }

  /**
   * Get build console output
   */
  async getConsoleOutput(jobName, buildNumber) {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    const encodedName = encodeURIComponent(jobName);

    try {
      const response = await this.client.get(`/job/${encodedName}/${buildNumber}/consoleText`);
      return response.data;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get console output: ${error.message}`);
    }
  }

  /**
   * Get build info
   */
  async getBuildInfo(jobName, buildNumber) {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    const encodedName = encodeURIComponent(jobName);

    try {
      const response = await this.client.get(`/job/${encodedName}/${buildNumber}/api/json`);
      return response.data;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get build info: ${error.message}`);
    }
  }

  /**
   * Stop a build
   */
  async stopBuild(jobName, buildNumber) {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    const encodedName = encodeURIComponent(jobName);

    try {
      await this.client.post(`/job/${encodedName}/${buildNumber}/stop`);
      return { success: true };
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to stop build: ${error.message}`);
    }
  }

  /**
   * Get queue info
   */
  async getQueue() {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    try {
      const response = await this.client.get('/queue/api/json');
      return response.data;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get queue: ${error.message}`);
    }
  }

  /**
   * Get computer/node info
   */
  async getComputers() {
    if (!this.client) {
      throw new Error('Jenkins client not initialized');
    }

    try {
      const response = await this.client.get('/computer/api/json');
      return response.data.computers;
    } catch (error) {
      console.error('Jenkins API error:', error.message);
      throw new Error(`Failed to get computers: ${error.message}`);
    }
  }

  /**
   * Check if Jenkins is available
   */
  isAvailable() {
    return this.client !== null;
  }
}

module.exports = new JenkinsClient();
