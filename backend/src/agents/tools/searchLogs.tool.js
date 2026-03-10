/**
 * Search Logs Tool
 * Searches and filters logs from various sources
 */

const axios = require('axios');
const config = require('../../config');

module.exports = {
  name: 'search_logs',
  description: 'Search and filter logs from CI/CD systems, Kubernetes, or other infrastructure. Useful for finding specific errors or patterns across multiple sources.',
  category: 'logs',
  requiresApproval: false,
  retryable: true,
  timeout: 30000,
  parameters: {
    type: 'object',
    properties: {
      source: {
        type: 'string',
        enum: ['github', 'gitlab', 'kubernetes', 'elastic', 'datadog', 'cloudwatch'],
        description: 'Log source to search'
      },
      query: {
        type: 'string',
        description: 'Search query or filter'
      },
      projectId: {
        type: 'string',
        description: 'Project ID for filtering'
      },
      startTime: {
        type: 'string',
        description: 'Start time for search (ISO date)'
      },
      endTime: {
        type: 'string',
        description: 'End time for search (ISO date)'
      },
      level: {
        type: 'string',
        enum: ['debug', 'info', 'warning', 'error', 'critical'],
        description: 'Log level filter'
      },
      limit: {
        type: 'number',
        description: 'Maximum number of results'
      }
    },
    required: ['source', 'query']
  },

  /**
   * Execute the search logs tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Search results
   */
  async execute(params, context) {
    const { source, query, projectId, startTime, endTime, level, limit = 100 } = params;
    
    console.log(`🔎 Searching logs from ${source}: ${query}`);

    try {
      let results;

      switch (source) {
        case 'github':
          results = await this.searchGitHubLogs({ query, projectId, limit });
          break;

        case 'gitlab':
          results = await this.searchGitLabLogs({ query, projectId, limit });
          break;

        case 'kubernetes':
          results = await this.searchKubernetesLogs({ query, projectId, startTime, endTime, limit });
          break;

        case 'elastic':
          results = await this.searchElasticLogs({ query, startTime, endTime, level, limit });
          break;

        case 'datadog':
          results = await this.searchDatadogLogs({ query, startTime, endTime, level, limit });
          break;

        case 'cloudwatch':
          results = await this.searchCloudWatchLogs({ query, projectId, startTime, endTime, limit });
          break;

        default:
          throw new Error(`Unsupported log source: ${source}`);
      }

      return {
        success: true,
        source,
        count: results.length,
        results,
        summary: this.generateSummary(results)
      };
    } catch (error) {
      console.error('Search logs tool error:', error);
      return {
        success: false,
        message: `Failed to search logs: ${error.message}`,
        error: error.message
      };
    }
  },

  /**
   * Search GitHub workflow logs
   */
  async searchGitHubLogs({ query, projectId, limit }) {
    const { githubToken } = config.external;
    
    if (!githubToken) {
      throw new Error('GitHub token not configured');
    }

    const [owner, repo] = projectId.split('/');
    
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/actions/runs`,
      {
        headers: {
          Authorization: `token ${githubToken}`,
          Accept: 'application/vnd.github.v3+json'
        },
        params: {
          per_page: limit
        }
      }
    );

    const runs = response.data.workflow_runs || [];
    
    return runs
      .filter(run => 
        run.name?.toLowerCase().includes(query.toLowerCase()) ||
        run.status?.toLowerCase().includes(query.toLowerCase()) ||
        run.conclusion?.toLowerCase().includes(query.toLowerCase())
      )
      .map(run => ({
        id: run.id,
        name: run.name,
        status: run.status,
        conclusion: run.conclusion,
        workflow_id: run.workflow_id,
        branch: run.head_branch,
        commit: run.head_sha,
        url: run.html_url,
        created_at: run.created_at
      }));
  },

  /**
   * Search GitLab pipeline logs
   */
  async searchGitLabLogs({ query, projectId, limit }) {
    const { gitlabToken, gitlabUrl } = config.external;
    
    if (!gitlabToken) {
      throw new Error('GitLab token not configured');
    }

    const response = await axios.get(
      `${gitlabUrl || 'https://gitlab.com'}/api/v4/projects/${encodeURIComponent(projectId)}/pipelines`,
      {
        headers: {
          'PRIVATE-TOKEN': gitlabToken
        },
        params: {
          per_page: limit
        }
      }
    );

    return response.data
      .filter(pipeline => 
        pipeline.status?.toLowerCase().includes(query.toLowerCase()) ||
        pipeline.ref?.toLowerCase().includes(query.toLowerCase())
      )
      .map(pipeline => ({
        id: pipeline.id,
        status: pipeline.status,
        ref: pipeline.ref,
        sha: pipeline.sha,
        web_url: pipeline.web_url,
        created_at: pipeline.created_at
      }));
  },

  /**
   * Search Kubernetes logs
   */
  async searchKubernetesLogs({ query, namespace, startTime, endTime, limit }) {
    return [{
      source: 'kubernetes',
      message: 'Kubernetes log search requires K8s API configuration',
      note: 'Configure kubernetes API in settings'
    }];
  },

  /**
   * Search Elastic logs
   */
  async searchElasticLogs({ query, startTime, endTime, level, limit }) {
    const { elasticUrl, elasticApiKey } = config.external;
    
    if (!elasticUrl) {
      throw new Error('Elasticsearch not configured');
    }

    const response = await axios.post(
      `${elasticUrl}/_search`,
      {
        query: {
          bool: {
            must: [
              { match: { message: query } }
            ],
            filter: []
          }
        },
        sort: [{ '@timestamp': 'desc' }],
        size: limit
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `ApiKey ${elasticApiKey}`
        }
      }
    );

    return response.data.hits.hits.map(hit => ({
      ...hit._source,
      _score: hit._score
    }));
  },

  /**
   * Search Datadog logs
   */
  async searchDatadogLogs({ query, startTime, endTime, level, limit }) {
    const { datadogApiKey, datadogAppKey } = config.external;
    
    if (!datadogApiKey) {
      throw new Error('Datadog not configured');
    }

    const params = new URLSearchParams({
      query: `${query} ${level ? `level:${level}` : ''}`,
      limit: limit.toString()
    });

    if (startTime) params.append('from', new Date(startTime).getTime().toString());
    if (endTime) params.append('to', new Date(endTime).getTime().toString());

    const response = await axios.get(
      `https://api.datadoghq.com/api/v2/logs/events?${params}`,
      {
        headers: {
          'DD-API-KEY': datadogApiKey,
          'DD-APPLICATION-KEY': datadogAppKey
        }
      }
    );

    return response.data.data || [];
  },

  /**
   * Search CloudWatch logs
   */
  async searchCloudWatchLogs({ query, logGroup, startTime, endTime, limit }) {
    return [{
      source: 'cloudwatch',
      message: 'CloudWatch log search requires AWS SDK configuration',
      note: 'Configure AWS credentials in settings'
    }];
  },

  /**
   * Generate summary of search results
   */
  generateSummary(results) {
    const summary = {
      total: results.length,
      byStatus: {},
      byLevel: {}
    };

    for (const result of results) {
      if (result.status || result.conclusion) {
        const status = result.conclusion || result.status;
        summary.byStatus[status] = (summary.byStatus[status] || 0) + 1;
      }
      if (result.level) {
        summary.byLevel[result.level] = (summary.byLevel[result.level] || 0) + 1;
      }
    }

    return summary;
  }
};
