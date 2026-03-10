/**
 * Get History Tool
 * Retrieves historical data about pipelines, incidents, and analyses
 */

const historyService = require('../../services/history.service');
const Analysis = require('../../models/analysis.model');

module.exports = {
  name: 'get_history',
  description: 'Retrieve historical data about past pipelines, incidents, analyses, and automation runs. Useful for finding patterns and similar past issues.',
  category: 'history',
  requiresApproval: false,
  retryable: true,
  timeout: 15000,
  parameters: {
    type: 'object',
    properties: {
      type: {
        type: 'string',
        enum: ['pipeline', 'incident', 'analysis', 'automation', 'all'],
        description: 'Type of history to retrieve'
      },
      projectId: {
        type: 'string',
        description: 'Filter by project ID'
      },
      limit: {
        type: 'number',
        description: 'Maximum number of records to return'
      },
      offset: {
        type: 'number',
        description: 'Number of records to skip'
      },
      status: {
        type: 'string',
        description: 'Filter by status (success, failed, running)'
      },
      startDate: {
        type: 'string',
        description: 'Start date for filtering (ISO date string)'
      },
      endDate: {
        type: 'string',
        description: 'End date for filtering (ISO date string)'
      },
      searchTerm: {
        type: 'string',
        description: 'Search term for filtering results'
      }
    },
    required: ['type']
  },

  /**
   * Execute the get history tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} History results
   */
  async execute(params, context) {
    const { type, projectId, limit = 10, offset = 0, status, startDate, endDate, searchTerm } = params;
    
    console.log(`📜 Getting ${type} history`, { projectId, limit, offset });

    try {
      let results = [];
      let total = 0;

      // Build query
      const query = {};
      if (projectId) query.projectId = projectId;
      if (status) query.status = status;
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
      }

      switch (type) {
        case 'pipeline':
        case 'incident':
        case 'automation':
          // Use history service for these types
          const historyResults = await historyService.getHistory({
            type,
            query,
            limit,
            offset,
            searchTerm
          });
          results = historyResults.data || [];
          total = historyResults.total || 0;
          break;

        case 'analysis':
          // Use Analysis model directly
          const analysisResults = await Analysis.find(query)
            .sort({ createdAt: -1 })
            .skip(offset)
            .limit(limit)
            .lean();
          results = analysisResults;
          total = await Analysis.countDocuments(query);
          break;

        case 'all':
          // Get all types and combine
          const [pipelines, incidents, automations, analyses] = await Promise.all([
            historyService.getHistory({ type: 'pipeline', query, limit: Math.floor(limit / 4), offset }),
            historyService.getHistory({ type: 'incident', query, limit: Math.floor(limit / 4), offset }),
            historyService.getHistory({ type: 'automation', query, limit: Math.floor(limit / 4), offset }),
            Analysis.find(query).sort({ createdAt: -1 }).limit(Math.floor(limit / 4)).lean()
          ]);

          results = [
            ...(pipelines.data || []).map(r => ({ ...r, historyType: 'pipeline' })),
            ...(incidents.data || []).map(r => ({ ...r, historyType: 'incident' })),
            ...(automations.data || []).map(r => ({ ...r, historyType: 'automation' })),
            ...analyses.map(r => ({ ...r, historyType: 'analysis' }))
          ].slice(0, limit);

          total = (pipelines.total || 0) + (incidents.total || 0) + (automations.total || 0) + await Analysis.countDocuments(query);
          break;

        default:
          throw new Error(`Unknown history type: ${type}`);
      }

      return {
        success: true,
        type,
        count: results.length,
        total,
        results,
        pagination: {
          limit,
          offset,
          hasMore: offset + results.length < total
        }
      };
    } catch (error) {
      console.error('Get history tool error:', error);
      return {
        success: false,
        message: `Failed to get history: ${error.message}`,
        error: error.message
      };
    }
  }
};
