/**
 * ArgoCD Integration Client
 * Provides integration with ArgoCD for GitOps deployments and application management
 */

const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

class ArgoCDClient {
  constructor() {
    this.baseUrl = process.env.ARGOCD_URL || 'http://localhost:8080';
    this.username = process.env.ARGOCD_USERNAME || 'admin';
    this.password = process.env.ARGOCD_PASSWORD;
    this.token = null;
    this.client = null;
    
    if (this.password) {
      this.client = axios.create({
        baseURL: this.baseUrl,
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
   * Login and get token
   */
  async login() {
    if (!this.password) {
      throw new Error('ArgoCD password not configured');
    }

    try {
      const response = await this.client.post('/api/v1/session', {
        username: this.username,
        password: this.password
      });
      
      this.token = response.data.token;
      this.client.defaults.headers['Authorization'] = `Bearer ${this.token}`;
      return this.token;
    } catch (error) {
      console.error('Failed to login to ArgoCD:', error.message);
      throw error;
    }
  }

  /**
   * Ensure token is available
   */
  async ensureToken() {
    if (!this.token) {
      await this.login();
    }
  }

  /**
   * List applications
   */
  async listApplications(options = {}) {
    try {
      await this.ensureToken();
      
      const response = await this.client.get('/api/v1/applications', {
        params: options
      });
      
      return response.data.items.map(app => ({
        name: app.metadata.name,
        namespace: app.metadata.namespace,
        labels: app.metadata.labels,
        annotations: app.metadata.annotations,
        status: app.status?.sync?.status,
        health: app.status?.health?.status,
        healthMessage: app.status?.health?.message,
        revision: app.status?.sync?.revision,
        deployedAt: app.status?.operationState?.finishedAt,
        createdAt: app.metadata.creationTimestamp,
        source: app.spec?.source?.repoURL,
        path: app.spec?.source?.path,
        targetRevision: app.spec?.source?.targetRevision
      }));
    } catch (error) {
      console.error('Failed to list ArgoCD applications:', error.message);
      throw error;
    }
  }

  /**
   * Get application details
   */
  async getApplication(appName) {
    try {
      await this.ensureToken();
      
      const response = await this.client.get(`/api/v1/applications/${appName}`);
      const app = response.data;
      
      return {
        name: app.metadata.name,
        namespace: app.metadata.namespace,
        labels: app.metadata.labels,
        annotations: app.metadata.annotations,
        status: app.status?.sync?.status,
        health: app.status?.health?.status,
        healthMessage: app.status?.health?.message,
        revision: app.status?.sync?.revision,
        source: app.spec?.source,
        destination: app.spec?.destination,
        operationState: app.status?.operationState,
        history: app.status?.history,
        resources: app.status?.resources,
        createdAt: app.metadata.creationTimestamp
      };
    } catch (error) {
      console.error('Failed to get ArgoCD application:', error.message);
      throw error;
    }
  }

  /**
   * Create application
   */
  async createApplication(appName, spec) {
    try {
      await this.ensureToken();
      
      const response = await this.client.post('/api/v1/applications', {
        metadata: {
          name: appName
        },
        spec: spec
      });
      
      return {
        name: response.data.metadata.name,
        created: true
      };
    } catch (error) {
      console.error('Failed to create ArgoCD application:', error.message);
      throw error;
    }
  }

  /**
   * Update application
   */
  async updateApplication(appName, spec) {
    try {
      await this.ensureToken();
      
      const response = await this.client.put(`/api/v1/applications/${appName}`, {
        metadata: {
          name: appName
        },
        spec: spec
      });
      
      return {
        name: response.data.metadata.name,
        updated: true
      };
    } catch (error) {
      console.error('Failed to update ArgoCD application:', error.message);
      throw error;
    }
  }

  /**
   * Delete application
   */
  async deleteApplication(appName) {
    try {
      await this.ensureToken();
      
      await this.client.delete(`/api/v1/applications/${appName}`);
      
      return { name: appName, deleted: true };
    } catch (error) {
      console.error('Failed to delete ArgoCD application:', error.message);
      throw error;
    }
  }

  /**
   * Sync application
   */
  async syncApplication(appName, revision = 'HEAD', strategy = {}) {
    try {
      await this.ensureToken();
      
      const response = await this.client.post(`/api/v1/applications/${appName}/sync`, {
        revision,
        prune: strategy.prune || false,
        dryRun: strategy.dryRun || false,
        strategy: strategy.strategy || undefined
      });
      
      return {
        name: appName,
        operation: response.data.operation,
        synced: true
      };
    } catch (error) {
      console.error('Failed to sync ArgoCD application:', error.message);
      throw error;
    }
  }

  /**
   * Rollback application
   */
  async rollbackApplication(appName, revision) {
    try {
      await this.ensureToken();
      
      const response = await this.client.post(`/api/v1/applications/${appName}/rollback`, {
        revision: revision.toString()
      });
      
      return {
        name: appName,
        rollbacked: true,
        revision
      };
    } catch (error) {
      console.error('Failed to rollback ArgoCD application:', error.message);
      throw error;
    }
  }

  /**
   * Get application logs
   */
  async getApplicationLogs(appName, options = {}) {
    try {
      await this.ensureToken();
      
      const { container, pod, tailLines = 100 } = options;
      const response = await this.client.get(`/api/v1/applications/${appName}/logs`, {
        params: {
          container,
          pod,
          tailLines
        }
      });
      
      return response.data.map(log => ({
        timestamp: log.time,
        pod: log.pod,
        container: log.containerName,
        message: log.content
      }));
    } catch (error) {
      console.error('Failed to get ArgoCD application logs:', error.message);
      throw error;
    }
  }

  /**
   * Get application resource tree
   */
  async getApplicationResourceTree(appName) {
    try {
      await this.ensureToken();
      
      const response = await this.client.get(`/api/v1/applications/${appName}/resource-tree`);
      
      return response.data.nodes.map(node => ({
        name: node.name,
        kind: node.kind,
        namespace: node.namespace,
        group: node.group,
        version: node.version,
        status: node.status,
        health: node.health,
        createdAt: node.createdAt
      }));
    } catch (error) {
      console.error('Failed to get ArgoCD resource tree:', error.message);
      throw error;
    }
  }

  /**
   * List projects
   */
  async listProjects() {
    try {
      await this.ensureToken();
      
      const response = await this.client.get('/api/v1/projects');
      
      return response.data.items.map(project => ({
        name: project.metadata.name,
        description: project.spec?.description,
        sourceRepos: project.spec?.sourceRepos,
        destinations: project.spec?.destinations,
        createdAt: project.metadata.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list ArgoCD projects:', error.message);
      throw error;
    }
  }

  /**
   * Get project details
   */
  async getProject(projectName) {
    try {
      await this.ensureToken();
      
      const response = await this.client.get(`/api/v1/projects/${projectName}`);
      
      return {
        name: response.data.metadata.name,
        description: response.data.spec?.description,
        sourceRepos: response.data.spec?.sourceRepos,
        destinations: response.data.spec?.destinations,
        roles: response.data.spec?.roles,
        createdAt: response.data.metadata.creationTimestamp
      };
    } catch (error) {
      console.error('Failed to get ArgoCD project:', error.message);
      throw error;
    }
  }

  /**
   * Get cluster info
   */
  async listClusters() {
    try {
      await this.ensureToken();
      
      const response = await this.client.get('/api/v1/clusters');
      
      return response.data.items.map(cluster => ({
        name: cluster.name,
        server: cluster.server,
        config: {
          username: cluster.config?.username,
          tlsClientConfig: cluster.config?.tlsClientConfig
        },
        connectionState: cluster.connectionState,
        version: cluster.version,
        createdAt: cluster.metadata?.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list ArgoCD clusters:', error.message);
      throw error;
    }
  }

  /**
   * Get repository info
   */
  async listRepositories() {
    try {
      await this.ensureToken();
      
      const response = await this.client.get('/api/v1/repositories');
      
      return response.data.items.map(repo => ({
        name: repo.name,
        type: repo.type,
        url: repo.url,
        connectionState: repo.connectionState,
        createdAt: repo.metadata?.creationTimestamp
      }));
    } catch (error) {
      console.error('Failed to list ArgoCD repositories:', error.message);
      throw error;
    }
  }

  /**
   * Get application events
   */
  async getApplicationEvents(appName) {
    try {
      await this.ensureToken();
      
      const response = await this.client.get(`/api/v1/applications/${appName}/events`);
      
      return response.data.map(event => ({
        type: event.type,
        reason: event.reason,
        message: event.message,
        involvedObject: event.involvedObject,
        firstTimestamp: event.firstTimestamp,
        lastTimestamp: event.lastTimestamp,
        count: event.count
      }));
    } catch (error) {
      console.error('Failed to get ArgoCD application events:', error.message);
      throw error;
    }
  }

  /**
   * Get app details with health and sync status
   */
  async getAppStatus(appName) {
    try {
      const app = await this.getApplication(appName);
      
      return {
        name: app.name,
        sync: {
          status: app.status,
          revision: app.revision,
          comparedTo: app.source
        },
        health: {
          status: app.health,
          message: app.healthMessage
        },
        operation: app.operationState,
        resources: app.resources?.length || 0,
        createdAt: app.createdAt
      };
    } catch (error) {
      console.error('Failed to get ArgoCD app status:', error.message);
      throw error;
    }
  }
}

module.exports = new ArgoCDClient();
