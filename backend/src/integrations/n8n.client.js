/**
 * n8n Integration Client
 * Provides integration with n8n workflow automation platform
 */

const axios = require('axios');
const config = require('../config');

class N8nClient {
  constructor() {
    this.baseUrl = process.env.N8N_URL || 'http://localhost:5678';
    this.credentials = {
      email: process.env.N8N_USER || 'admin',
      password: process.env.N8N_PASSWORD || 'admin'
    };
    this.webhookTest = process.env.N8N_WEBHOOK_TEST;
    this.webhookProduction = process.env.N8N_WEBHOOK_PROD;
  }

  /**
   * Get headers for n8n API requests
   */
  getHeaders() {
    return {
      'Content-Type': 'application/json'
    };
  }

  /**
   * Check if n8n is available
   */
  isAvailable() {
    return !!process.env.N8N_URL || !!this.webhookTest;
  }

  /**
   * Test connection to n8n
   */
  async testConnection() {
    try {
      // Try to get workflow list (requires authentication)
      const response = await axios.get(`${this.baseUrl}/rest/workflows`, {
        headers: this.getHeaders(),
        auth: this.credentials
      });
      
      return {
        connected: true,
        workflows: response.data?.length || 0,
        url: this.baseUrl
      };
    } catch (error) {
      // If auth fails, check if n8n is at least reachable
      try {
        await axios.get(`${this.baseUrl}/health`, { timeout: 5000 });
        return {
          connected: true,
          workflows: 'unknown',
          url: this.baseUrl,
          message: 'Reachable but authentication may be needed'
        };
      } catch {
        return {
          connected: false,
          error: error.message,
          url: this.baseUrl
        };
      }
    }
  }

  /**
   * Get all workflows
   */
  async getWorkflows() {
    try {
      const response = await axios.get(`${this.baseUrl}/rest/workflows`, {
        headers: this.getHeaders(),
        auth: this.credentials
      });
      return response.data;
    } catch (error) {
      console.error('n8n getWorkflows error:', error.message);
      throw new Error(`Failed to get workflows: ${error.message}`);
    }
  }

  /**
   * Get specific workflow
   */
  async getWorkflow(id) {
    try {
      const response = await axios.get(`${this.baseUrl}/rest/workflows/${id}`, {
        headers: this.getHeaders(),
        auth: this.credentials
      });
      return response.data;
    } catch (error) {
      console.error('n8n getWorkflow error:', error.message);
      throw new Error(`Failed to get workflow: ${error.message}`);
    }
  }

  /**
   * Activate a workflow
   */
  async activateWorkflow(id) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/workflows/${id}/activate`,
        {},
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return { success: true, active: response.data?.active };
    } catch (error) {
      console.error('n8n activateWorkflow error:', error.message);
      throw new Error(`Failed to activate workflow: ${error.message}`);
    }
  }

  /**
   * Deactivate a workflow
   */
  async deactivateWorkflow(id) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/workflows/${id}/deactivate`,
        {},
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return { success: true, active: response.data?.active };
    } catch (error) {
      console.error('n8n deactivateWorkflow error:', error.message);
      throw new Error(`Failed to deactivate workflow: ${error.message}`);
    }
  }

  /**
   * Trigger a workflow manually
   */
  async triggerWorkflow(id, data = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/workflows/${id}/trigger`,
        data,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n triggerWorkflow error:', error.message);
      throw new Error(`Failed to trigger workflow: ${error.message}`);
    }
  }

  /**
   * Get execution history
   */
  async getExecutions(options = {}) {
    try {
      const { limit = 20, status } = options;
      const params = new URLSearchParams();
      params.append('limit', limit);
      if (status) params.append('status', status);

      const response = await axios.get(
        `${this.baseUrl}/rest/executions?${params}`,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n getExecutions error:', error.message);
      throw new Error(`Failed to get executions: ${error.message}`);
    }
  }

  /**
   * Get specific execution
   */
  async getExecution(id) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/rest/executions/${id}`,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n getExecution error:', error.message);
      throw new Error(`Failed to get execution: ${error.message}`);
    }
  }

  /**
   * Get available webhooks
   */
  async getWebhooks() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/rest/webhooks`,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n getWebhooks error:', error.message);
      throw new Error(`Failed to get webhooks: ${error.message}`);
    }
  }

  /**
   * Trigger webhook manually (for testing)
   */
  async triggerWebhook(webhookPath, data = {}) {
    try {
      const webhookUrl = `${this.baseUrl}/${webhookPath}`;
      const response = await axios.post(webhookUrl, data);
      return response.data;
    } catch (error) {
      console.error('n8n triggerWebhook error:', error.message);
      throw new Error(`Failed to trigger webhook: ${error.message}`);
    }
  }

  /**
   * Create a new workflow
   */
  async createWorkflow(workflow) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/rest/workflows`,
        workflow,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n createWorkflow error:', error.message);
      throw new Error(`Failed to create workflow: ${error.message}`);
    }
  }

  /**
   * Update an existing workflow
   */
  async updateWorkflow(id, workflow) {
    try {
      const response = await axios.put(
        `${this.baseUrl}/rest/workflows/${id}`,
        workflow,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n updateWorkflow error:', error.message);
      throw new Error(`Failed to update workflow: ${error.message}`);
    }
  }

  /**
   * Delete a workflow
   */
  async deleteWorkflow(id) {
    try {
      await axios.delete(
        `${this.baseUrl}/rest/workflows/${id}`,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return { success: true };
    } catch (error) {
      console.error('n8n deleteWorkflow error:', error.message);
      throw new Error(`Failed to delete workflow: ${error.message}`);
    }
  }

  /**
   * Get n8n credentials
   */
  async getCredentials() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/rest/credentials`,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n getCredentials error:', error.message);
      throw new Error(`Failed to get credentials: ${error.message}`);
    }
  }

  /**
   * Get n8n variables
   */
  async getVariables() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/rest/variables`,
        {
          headers: this.getHeaders(),
          auth: this.credentials
        }
      );
      return response.data;
    } catch (error) {
      console.error('n8n getVariables error:', error.message);
      throw new Error(`Failed to get variables: ${error.message}`);
    }
  }
}

module.exports = new N8nClient();

