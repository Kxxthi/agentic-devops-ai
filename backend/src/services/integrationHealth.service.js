/**
 * Integration Health Service
 * Tests connectivity and status of all external integrations
 */

const axios = require('axios');
const config = require('../config');
const githubActionsService = require('../services/githubActions.service');
const jenkinsClient = require('../integrations/jenkins.client');
const kubernetesClient = require('../integrations/kubernetes.client');
const azureDevOpsClient = require('../integrations/azureDevOps.client');
const argocdClient = require('../integrations/argocd.client');

class IntegrationHealthService {
  /**
   * Test GitHub connection
   */
  async testGitHub() {
    try {
      const result = await githubActionsService.testConnection();
      return {
        name: 'GitHub',
        status: result.connected ? 'connected' : 'disconnected',
        message: result.connected 
          ? `Connected to ${result.repository}` 
          : result.error || 'Not configured',
        details: result.connected ? {
          repository: result.repository,
          visibility: result.visibility,
          defaultBranch: result.default_branch
        } : null,
        configured: !!(process.env.GITHUB_TOKEN && process.env.GITHUB_OWNER && process.env.GITHUB_REPO)
      };
    } catch (error) {
      return {
        name: 'GitHub',
        status: 'error',
        message: error.message,
        configured: !!(process.env.GITHUB_TOKEN && process.env.GITHUB_OWNER && process.env.GITHUB_REPO)
      };
    }
  }

  /**
   * Test Jenkins connection
   */
  async testJenkins() {
    try {
      if (!jenkinsClient.isAvailable()) {
        return {
          name: 'Jenkins',
          status: 'disconnected',
          message: 'Jenkins not configured - missing JENKINS_URL',
          configured: !!config.integrations?.jenkins?.url
        };
      }

      const info = await jenkinsClient.getServerInfo();
      return {
        name: 'Jenkins',
        status: 'connected',
        message: `Connected to Jenkins: ${info.mode || 'Unknown'}`,
        details: {
          version: info.version,
          mode: info.mode,
          nodeCount: info.numExecutors
        },
        configured: true
      };
    } catch (error) {
      return {
        name: 'Jenkins',
        status: 'error',
        message: error.message,
        configured: !!config.integrations?.jenkins?.url
      };
    }
  }

  /**
   * Test Kubernetes connection
   */
  async testKubernetes() {
    try {
      if (!kubernetesClient.isAvailable()) {
        return {
          name: 'Kubernetes',
          status: 'disconnected',
          message: 'Kubernetes not configured - no valid kubeconfig',
          configured: false
        };
      }

      const info = await kubernetesClient.getClusterInfo();
      return {
        name: 'Kubernetes',
        status: 'connected',
        message: `Connected to Kubernetes cluster`,
        details: {
          version: info.version,
          platform: info.platform
        },
        configured: true
      };
    } catch (error) {
      return {
        name: 'Kubernetes',
        status: 'error',
        message: error.message,
        configured: kubernetesClient.isAvailable()
      };
    }
  }

  /**
   * Test Azure DevOps connection
   */
  async testAzureDevOps() {
    try {
      if (!azureDevOpsClient.isAvailable()) {
        return {
          name: 'Azure DevOps',
          status: 'disconnected',
          message: 'Azure DevOps not configured - missing AZURE_ORG or AZURE_TOKEN',
          configured: !!(config.integrations?.azureDevOps?.organization && config.integrations?.azureDevOps?.token)
        };
      }

      const projects = await azureDevOpsClient.listProjects();
      return {
        name: 'Azure DevOps',
        status: 'connected',
        message: `Connected to Azure DevOps organization`,
        details: {
          organization: config.integrations?.azureDevOps?.organization,
          projectCount: projects.length
        },
        configured: true
      };
    } catch (error) {
      return {
        name: 'Azure DevOps',
        status: 'error',
        message: error.message,
        configured: !!(config.integrations?.azureDevOps?.organization && config.integrations?.azureDevOps?.token)
      };
    }
  }

  /**
   * Test ArgoCD connection
   */
  async testArgoCD() {
    try {
      if (!argocdClient.isAvailable()) {
        return {
          name: 'ArgoCD',
          status: 'disconnected',
          message: 'ArgoCD not configured - missing ARGOCD_URL',
          configured: !!config.integrations?.argocd?.url
        };
      }

      const version = await argocdClient.getVersion();
      return {
        name: 'ArgoCD',
        status: 'connected',
        message: `Connected to ArgoCD`,
        details: {
          version: version.version
        },
        configured: true
      };
    } catch (error) {
      return {
        name: 'ArgoCD',
        status: 'error',
        message: error.message,
        configured: !!config.integrations?.argocd?.url
      };
    }
  }

  /**
   * Test SMTP/Email connection
   */
  async testEmail() {
    const emailConfigured = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
    
    if (!emailConfigured) {
      return {
        name: 'Email (SMTP)',
        status: 'disconnected',
        message: 'Email not configured - missing SMTP credentials',
        configured: false
      };
    }

    return {
      name: 'Email (SMTP)',
      status: 'configured',
      message: `SMTP configured: ${process.env.SMTP_HOST}`,
      details: {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587
      },
      configured: true
    };
  }

  /**
   * Test Twilio/SMS connection
   */
  async testSMS() {
    const smsConfigured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
    
    if (!smsConfigured) {
      return {
        name: 'SMS (Twilio)',
        status: 'disconnected',
        message: 'SMS not configured - missing Twilio credentials',
        configured: false
      };
    }

    return {
      name: 'SMS (Twilio)',
      status: 'configured',
      message: 'Twilio SMS configured',
      configured: true
    };
  }

  /**
   * Test AI providers
   */
  async testAI() {
    const groqConfigured = !!process.env.GROQ_API_KEY;
    const openRouterConfigured = !!process.env.OPENROUTER_API_KEY;
    const openaiConfigured = !!process.env.OPENAI_API_KEY;

    const providers = [];
    if (groqConfigured) providers.push('Groq');
    if (openRouterConfigured) providers.push('OpenRouter');
    if (openaiConfigured) providers.push('OpenAI');

    if (providers.length === 0) {
      return {
        name: 'AI Services',
        status: 'disconnected',
        message: 'No AI provider configured',
        configured: false
      };
    }

    return {
      name: 'AI Services',
      status: 'configured',
      message: `Configured providers: ${providers.join(', ')}`,
      details: {
        providers,
        primary: groqConfigured ? 'Groq' : openRouterConfigured ? 'OpenRouter' : 'OpenAI'
      },
      configured: true
    };
  }

  /**
   * Test database connection
   */
  async testDatabase() {
    const mongoose = require('mongoose');
    
    if (mongoose.connection.readyState === 1) {
      return {
        name: 'MongoDB',
        status: 'connected',
        message: `Connected to MongoDB`,
        details: {
          database: mongoose.connection.name,
          host: mongoose.connection.host
        },
        configured: true
      };
    }

    return {
      name: 'MongoDB',
      status: 'disconnected',
      message: 'MongoDB not connected',
      configured: true
    };
  }

  /**
   * Get all integration health statuses
   */
  async getAllIntegrationHealth() {
    const [
      github,
      jenkins,
      kubernetes,
      azureDevOps,
      argocd,
      email,
      sms,
      ai,
      database
    ] = await Promise.all([
      this.testGitHub(),
      this.testJenkins(),
      this.testKubernetes(),
      this.testAzureDevOps(),
      this.testArgoCD(),
      this.testEmail(),
      this.testSMS(),
      this.testAI(),
      this.testDatabase()
    ]);

    const integrations = [github, jenkins, kubernetes, azureDevOps, argocd, email, sms, ai, database];
    
    const summary = {
      total: integrations.length,
      connected: integrations.filter(i => i.status === 'connected').length,
      configured: integrations.filter(i => i.status === 'configured').length,
      disconnected: integrations.filter(i => i.status === 'disconnected').length,
      error: integrations.filter(i => i.status === 'error').length
    };

    return {
      timestamp: new Date().toISOString(),
      summary,
      integrations
    };
  }

  /**
   * Test specific integration by name
   */
  async testIntegration(name) {
    switch (name.toLowerCase()) {
      case 'github':
        return await this.testGitHub();
      case 'jenkins':
        return await this.testJenkins();
      case 'kubernetes':
      case 'k8s':
        return await this.testKubernetes();
      case 'azure':
      case 'azuredevops':
        return await this.testAzureDevOps();
      case 'argocd':
        return await this.testArgoCD();
      case 'email':
        return await this.testEmail();
      case 'sms':
      case 'twilio':
        return await this.testSMS();
      case 'ai':
        return await this.testAI();
      case 'database':
      case 'mongodb':
        return await this.testDatabase();
      default:
        throw new Error(`Unknown integration: ${name}`);
    }
  }
}

module.exports = new IntegrationHealthService();

