/**
 * Terraform Integration Client
 * Provides integration with Terraform Cloud/Enterprise for IaC management
 */

const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

class TerraformClient {
  constructor() {
    this.baseUrl = process.env.TERRAFORM_CLOUD_URL || 'https://app.terraform.io/api/v2';
    this.token = process.env.TERRAFORM_TOKEN;
    this.organization = process.env.TERRAFORM_ORG;
    
    this.client = null;
    if (this.token) {
      this.client = axios.create({
        baseURL: this.baseUrl,
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/vnd.api+json'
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
   * List workspaces
   */
  async listWorkspaces(options = {}) {
    try {
      const { pageNumber = 1, pageSize = 20 } = options;
      const response = await this.client.get(`/organizations/${this.organization}/workspaces`, {
        params: {
          'page[number]': pageNumber,
          'page[size]': pageSize
        }
      });
      
      return response.data.data.map(ws => ({
        id: ws.id,
        name: ws.attributes.name,
        description: ws.attributes.description,
        terraformVersion: ws.attributes.terraform_version,
        workingDirectory: ws.attributes.working_directory,
        vcsRepo: ws.attributes.vcs_repo,
        vcsBranch: ws.attributes.vcs_branch,
        executionMode: ws.attributes.execution_mode,
        createdAt: ws.attributes.created_at,
        updatedAt: ws.attributes.updated_at
      }));
    } catch (error) {
      console.error('Failed to list Terraform workspaces:', error.message);
      throw error;
    }
  }

  /**
   * Get workspace details
   */
  async getWorkspace(workspaceName) {
    try {
      const response = await this.client.get(
        `/organizations/${this.organization}/workspaces/${workspaceName}`
      );
      const ws = response.data.data;
      
      return {
        id: ws.id,
        name: ws.attributes.name,
        description: ws.attributes.description,
        terraformVersion: ws.attributes.terraform_version,
        workingDirectory: ws.attributes.working_directory,
        vcsRepo: ws.attributes.vcs_repo,
        vcsBranch: ws.attributes.vcs_branch,
        executionMode: ws.attributes.execution_mode,
        tags: ws.attributes.tag_names,
        createdAt: ws.attributes.created_at,
        updatedAt: ws.attributes.updated_at
      };
    } catch (error) {
      console.error('Failed to get Terraform workspace:', error.message);
      throw error;
    }
  }

  /**
   * Create workspace
   */
  async createWorkspace(workspaceName, options = {}) {
    try {
      const {
        description,
        terraformVersion,
        workingDirectory,
        vcsRepo,
        vcsBranch,
        executionMode = 'remote'
      } = options;

      const response = await this.client.post(
        `/organizations/${this.organization}/workspaces`,
        {
          data: {
            attributes: {
              name: workspaceName,
              description,
              terraform_version: terraformVersion,
              working_directory: workingDirectory,
              vcs_repo: vcsRepo ? {
                identifier: vcsRepo.identifier,
                oauth_token_id: vcsRepo.oauthTokenId,
                branch: vcsBranch
              } : null,
              execution_mode: executionMode
            },
            type: 'workspaces'
          }
        }
      );
      
      return {
        id: response.data.data.id,
        name: response.data.data.attributes.name,
        created: true
      };
    } catch (error) {
      console.error('Failed to create Terraform workspace:', error.message);
      throw error;
    }
  }

  /**
   * Delete workspace
   */
  async deleteWorkspace(workspaceName) {
    try {
      await this.client.delete(
        `/organizations/${this.organization}/workspaces/${workspaceName}`
      );
      
      return { name: workspaceName, deleted: true };
    } catch (error) {
      console.error('Failed to delete Terraform workspace:', error.message);
      throw error;
    }
  }

  /**
   * List runs in workspace
   */
  async listRuns(workspaceName, options = {}) {
    try {
      const { pageSize = 20 } = options;
      const response = await this.client.get(
        `/workspaces/${workspaceName}/runs`,
        {
          params: {
            'page[size]': pageSize
          }
        }
      );
      
      return response.data.data.map(run => ({
        id: run.id,
        status: run.attributes.status,
        source: run.attributes.source,
        message: run.attributes.message,
        plan: run.attributes.plan,
        apply: run.attributes.apply,
        createdAt: run.attributes.created_at,
        executedAt: run.attributes.executed_at,
        finishedAt: run.attributes.finished_at
      }));
    } catch (error) {
      console.error('Failed to list Terraform runs:', error.message);
      throw error;
    }
  }

  /**
   * Get run details
   */
  async getRun(runId) {
    try {
      const response = await this.client.get(`/runs/${runId}`);
      const run = response.data.data;
      
      return {
        id: run.id,
        status: run.attributes.status,
        source: run.attributes.source,
        message: run.attributes.message,
        workspace: run.relationships.workspace.data,
        commitSha: run.attributes.commit_sha,
        plan: run.attributes.plan,
        apply: run.attributes.apply,
        createdAt: run.attributes.created_at,
        executedAt: run.attributes.executed_at,
        finishedAt: run.attributes.finished_at
      };
    } catch (error) {
      console.error('Failed to get Terraform run:', error.message);
      throw error;
    }
  }

  /**
   * Create a new run (plan)
   */
  async createRun(workspaceName, options = {}) {
    try {
      const { message, branch, variables = {} } = options;
      
      const response = await this.client.post(
        `/workspaces/${workspaceName}/runs`,
        {
          data: {
            attributes: {
              message: message || 'Triggered via API',
              variables: Object.entries(variables).map(([key, value]) => ({
                key,
                value,
                category: 'terraform'
              }))
            },
            relationships: {
              workspace: {
                data: {
                  id: workspaceName // Will be resolved by API
                }
              }
            }
          }
        }
      );
      
      return {
        id: response.data.data.id,
        status: response.data.data.attributes.status,
        created: true
      };
    } catch (error) {
      console.error('Failed to create Terraform run:', error.message);
      throw error;
    }
  }

  /**
   * Apply run
   */
  async applyRun(runId) {
    try {
      const response = await this.client.post(
        `/runs/${runId}/actions/apply`,
        {}
      );
      
      return {
        id: response.data.data.id,
        status: response.data.data.attributes.status,
        applied: true
      };
    } catch (error) {
      console.error('Failed to apply Terraform run:', error.message);
      throw error;
    }
  }

  /**
   * Discard run
   */
  async discardRun(runId) {
    try {
      await this.client.post(
        `/runs/${runId}/actions/discard`,
        {}
      );
      
      return { id: runId, discarded: true };
    } catch (error) {
      console.error('Failed to discard Terraform run:', error.message);
      throw error;
    }
  }

  /**
   * Cancel run
   */
  async cancelRun(runId) {
    try {
      await this.client.post(
        `/runs/${runId}/actions/cancel`,
        {}
      );
      
      return { id: runId, cancelled: true };
    } catch (error) {
      console.error('Failed to cancel Terraform run:', error.message);
      throw error;
    }
  }

  /**
   * Get plan output
   */
  async getPlanOutput(runId) {
    try {
      const response = await this.client.get(`/runs/${runId}/plan`);
      
      return {
        id: response.data.data.id,
        status: response.data.data.attributes.status,
        hasChanges: response.data.data.attributes.has_changes,
        resourceAdditions: response.data.data.attributes.resource_additions,
        resourceChanges: response.data.data.attributes.resource_changes,
        resourceDestructions: response.data.data.attributes.resource_destructions
      };
    } catch (error) {
      console.error('Failed to get Terraform plan output:', error.message);
      throw error;
    }
  }

  /**
   * List state versions
   */
  async listStateVersions(workspaceName, options = {}) {
    try {
      const { pageSize = 20 } = options;
      const response = await this.client.get(
        `/workspaces/${workspaceName}/state-versions`,
        {
          params: {
            'page[size]': pageSize
          }
        }
      );
      
      return response.data.data.map(sv => ({
        id: sv.id,
        version: sv.attributes.serial,
        createdAt: sv.attributes.created_at,
        resources: sv.attributes.resources,
        providers: sv.attributes.providers
      }));
    } catch (error) {
      console.error('Failed to list Terraform state versions:', error.message);
      throw error;
    }
  }

  /**
   * Get current state
   */
  async getCurrentState(workspaceName) {
    try {
      const response = await this.client.get(
        `/workspaces/${workspaceName}/current-state-version`
      );
      
      const sv = response.data.data;
      return {
        id: sv.id,
        version: sv.attributes.serial,
        createdAt: sv.attributes.created_at,
        resources: sv.attributes.resources,
        state: sv.attributes.state // This might be truncated
      };
    } catch (error) {
      console.error('Failed to get current Terraform state:', error.message);
      throw error;
    }
  }

  /**
   * List variables
   */
  async listVariables(workspaceName) {
    try {
      const response = await this.client.get(
        `/workspaces/${workspaceName}/vars`
      );
      
      return response.data.data.map(v => ({
        id: v.id,
        key: v.attributes.key,
        value: v.attributes.value,
        category: v.attributes.category,
        sensitive: v.attributes.sensitive
      }));
    } catch (error) {
      console.error('Failed to list Terraform variables:', error.message);
      throw error;
    }
  }

  /**
   * Create variable
   */
  async createVariable(workspaceName, key, value, options = {}) {
    try {
      const { category = 'terraform', sensitive = false } = options;
      
      const response = await this.client.post(
        `/workspaces/${workspaceName}/vars`,
        {
          data: {
            attributes: {
              key,
              value,
              category,
              sensitive
            },
            type: 'vars'
          }
        }
      );
      
      return {
        id: response.data.data.id,
        key: response.data.data.attributes.key,
        created: true
      };
    } catch (error) {
      console.error('Failed to create Terraform variable:', error.message);
      throw error;
    }
  }

  /**
   * Update variable
   */
  async updateVariable(workspaceName, varId, value) {
    try {
      const response = await this.client.patch(
        `/workspaces/${workspaceName}/vars/${varId}`,
        {
          data: {
            id: varId,
            attributes: { value },
            type: 'vars'
          }
        }
      );
      
      return {
        id: response.data.data.id,
        key: response.data.data.attributes.key,
        updated: true
      };
    } catch (error) {
      console.error('Failed to update Terraform variable:', error.message);
      throw error;
    }
  }

  /**
   * Delete variable
   */
  async deleteVariable(workspaceName, varId) {
    try {
      await this.client.delete(
        `/workspaces/${workspaceName}/vars/${varId}`
      );
      
      return { id: varId, deleted: true };
    } catch (error) {
      console.error('Failed to delete Terraform variable:', error.message);
      throw error;
    }
  }

  /**
   * Get organization info
   */
  async getOrganization() {
    try {
      const response = await this.client.get(`/organizations/${this.organization}`);
      const org = response.data.data;
      
      return {
        id: org.id,
        name: org.attributes.name,
        plan: org.attributes.plan,
        createdAt: org.attributes.created_at
      };
    } catch (error) {
      console.error('Failed to get Terraform organization:', error.message);
      throw error;
    }
  }

  /**
   * List costs (Cost Estimation)
   */
  async getCostEstimate(runId) {
    try {
      const response = await this.client.get(`/runs/${runId}/cost-estimate`);
      
      return {
        id: response.data.data.id,
        status: response.data.data.attributes.status,
        currency: response.data.data.attributes.currency,
        estimatedTotalCost: response.data.data.attributes.estimated_total_cost,
        proposedMonthlyCost: response.data.data.attributes.proposed_monthly_cost,
        matchedResources: response.data.data.attributes.matched_resources_count,
        unmatchedResources: response.data.data.attributes.unmatched_resources_count
      };
    } catch (error) {
      console.error('Failed to get Terraform cost estimate:', error.message);
      throw error;
    }
  }
}

module.exports = new TerraformClient();
