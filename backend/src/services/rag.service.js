/**
 * RAG (Retrieval-Augmented Generation) Service
 * Provides AI-powered context retrieval
 */

const vectorStore = require('./vectorStore.service');
const embeddingService = require('./embedding.service');
const aiService = require('./ai.service');

class RAGService {
  constructor() {
    this.maxContextLength = 4000;
  }

  /**
   * Retrieve relevant context for a query
   */
  async retrieveContext(query, options = {}) {
    const { projectId, limit = 5, scoreThreshold = 0.7 } = options;

    try {
      // Search for similar incidents
      const similarIncidents = await vectorStore.findSimilarIncidents(query, {
        limit,
        scoreThreshold
      });

      // Also search in analysis history
      const similarAnalyses = await this.findSimilarAnalyses(query, {
        limit,
        scoreThreshold
      });

      return {
        incidents: similarIncidents,
        analyses: similarAnalyses
      };
    } catch (error) {
      console.error('Context retrieval failed:', error.message);
      return { incidents: [], analyses: [] };
    }
  }

  /**
   * Find similar analyses
   */
  async findSimilarAnalyses(query, options = {}) {
    const { limit = 5, scoreThreshold = 0.7 } = options;

    try {
      const vector = await embeddingService.generateEmbedding(query);
      
      return await vectorStore.search(vector, {
        limit,
        filter: {
          must: [
            { key: 'type', match: { value: 'analysis' } }
          ]
        },
        scoreThreshold
      });
    } catch (error) {
      console.error('Similar analyses search failed:', error.message);
      return [];
    }
  }

  /**
   * Generate augmented prompt with context
   */
  async augmentPrompt(query, options = {}) {
    const { includeHistory = true, maxHistory = 3 } = options;

    // Retrieve context
    const context = await this.retrieveContext(query, options);

    // Build context string
    let contextString = '';
    
    if (context.incidents.length > 0) {
      contextString += '\n\n## Similar Past Incidents:\n';
      for (const incident of context.incidents.slice(0, maxHistory)) {
        contextString += `\n### ${incident.payload.title}\n`;
        contextString += `Type: ${incident.payload.type}\n`;
        contextString += `Severity: ${incident.payload.severity}\n`;
        contextString += `Root Cause: ${incident.payload.rootCause}\n`;
        contextString += `Resolution: ${incident.payload.resolution}\n`;
        contextString += `Similarity: ${(incident.score * 100).toFixed(1)}%\n`;
      }
    }

    if (context.analyses.length > 0) {
      contextString += '\n\n## Similar Past Analyses:\n';
      for (const analysis of context.analyses.slice(0, maxHistory)) {
        contextString += `\n### ${analysis.payload.errorType}\n`;
        contextString += `Error: ${analysis.payload.errorMessage}\n`;
        contextString += `Root Cause: ${analysis.payload.rootCause}\n`;
        contextString += `Suggested Action: ${analysis.payload.suggestedAction}\n`;
        contextString += `Confidence: ${analysis.payload.confidence}%\n`;
      }
    }

    // Create augmented prompt
    const augmentedPrompt = `
You are an expert DevOps AI assistant with access to historical incident data.

${contextString}

## Current Query:
${query}

Based on the historical context above and your expertise, provide a detailed and accurate response. If there are relevant past incidents or analyses, use them to inform your answer.
`.trim();

    return {
      prompt: augmentedPrompt,
      context
    };
  }

  /**
   * Query with RAG
   */
  async queryWithRAG(query, options = {}) {
    try {
      // Get augmented prompt
      const { prompt, context } = await this.augmentPrompt(query, options);

      // Generate response with AI
      const response = await aiService.generateResponse(prompt, {
        systemPrompt: 'You are an expert DevOps AI assistant with access to historical incident data. Use the provided context to provide accurate and helpful responses.',
        temperature: options.temperature || 0.7,
        maxTokens: options.maxTokens || 1000
      });

      return {
        response,
        context,
        sources: {
          incidents: context.incidents.length,
          analyses: context.analyses.length
        }
      };
    } catch (error) {
      console.error('RAG query failed:', error.message);
      
      // Fallback to regular query
      const response = await aiService.generateResponse(query);
      return {
        response,
        context: null,
        sources: { incidents: 0, analyses: 0 },
        error: error.message
      };
    }
  }

  /**
   * Store incident in memory
   */
  async rememberIncident(incident) {
    try {
      return await vectorStore.storeIncidentMemory(incident);
    } catch (error) {
      console.error('Failed to remember incident:', error.message);
      throw error;
    }
  }

  /**
   * Store analysis in memory
   */
  async rememberAnalysis(analysis) {
    try {
      return await vectorStore.storeAnalysisMemory(analysis);
    } catch (error) {
      console.error('Failed to remember analysis:', error.message);
      throw error;
    }
  }

  /**
   * Get memory statistics
   */
  async getMemoryStats() {
    try {
      const info = await vectorStore.getCollectionInfo();
      return {
        vectorsCount: info?.vectors_count || 0,
        pointsCount: info?.points_count || 0,
        status: info?.status || 'unknown'
      };
    } catch (error) {
      console.error('Failed to get memory stats:', error.message);
      return { vectorsCount: 0, pointsCount: 0, status: 'unavailable' };
    }
  }

  /**
   * Check if RAG is ready
   */
  isReady() {
    return vectorStore.isReady();
  }
}

module.exports = new RAGService();
