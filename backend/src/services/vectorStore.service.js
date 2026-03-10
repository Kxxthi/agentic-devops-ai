/**
 * Vector Store Service
 * Provides vector storage and similarity search using Qdrant
 */

const { QdrantClient } = require('@qdrant/js-client-rest');
const config = require('../config');

class VectorStoreService {
  constructor() {
    this.client = null;
    this.collectionName = 'devops_memory';
    this.initializeClient();
  }

  initializeClient() {
    if (config.external.qdrantUrl) {
      this.client = new QdrantClient({
        url: config.external.qdrantUrl,
        apiKey: config.external.qdrantApiKey
      });
    }
  }

  /**
   * Create collection if not exists
   */
  async createCollection() {
    if (!this.client) {
      console.warn('Qdrant client not initialized');
      return null;
    }

    try {
      const collections = await this.client.getCollections();
      const exists = collections.collections.some(c => c.name === this.collectionName);
      
      if (!exists) {
        await this.client.createCollection(this.collectionName, {
          vectors: {
            size: 1536, // OpenAI embedding size
            distance: 'Cosine'
          }
        });
        console.log(`Collection ${this.collectionName} created`);
      }
      
      return true;
    } catch (error) {
      console.error('Failed to create collection:', error.message);
      throw error;
    }
  }

  /**
   * Add vectors to collection
   */
  async addVectors(points) {
    if (!this.client) {
      throw new Error('Vector store not initialized');
    }

    try {
      await this.client.upsert(this.collectionName, {
        wait: true,
        points: points.map(point => ({
          id: point.id,
          vector: point.vector,
          payload: point.payload
        }))
      });

      return { success: true, count: points.length };
    } catch (error) {
      console.error('Failed to add vectors:', error.message);
      throw error;
    }
  }

  /**
   * Search for similar vectors
   */
  async search(vector, options = {}) {
    if (!this.client) {
      throw new Error('Vector store not initialized');
    }

    const { limit = 5, filter, scoreThreshold } = options;

    try {
      const searchParams = {
        limit,
        vector
      };

      if (filter) {
        searchParams.filter = filter;
      }

      if (scoreThreshold) {
        searchParams.score_threshold = scoreThreshold;
      }

      const results = await this.client.search(this.collectionName, searchParams);

      return results.map(result => ({
        id: result.id,
        score: result.score,
        payload: result.payload
      }));
    } catch (error) {
      console.error('Search failed:', error.message);
      throw error;
    }
  }

  /**
   * Delete vectors by IDs
   */
  async deleteVectors(ids) {
    if (!this.client) {
      throw new Error('Vector store not initialized');
    }

    try {
      await this.client.delete(this.collectionName, {
        wait: true,
        points: ids
      });

      return { success: true, deleted: ids.length };
    } catch (error) {
      console.error('Failed to delete vectors:', error.message);
      throw error;
    }
  }

  /**
   * Get vector by ID
   */
  async getVector(id) {
    if (!this.client) {
      throw new Error('Vector store not initialized');
    }

    try {
      const results = await this.client.retrieve(this.collectionName, {
        ids: [id]
      });

      if (results.length === 0) return null;

      return {
        id: results[0].id,
        vector: results[0].vector,
        payload: results[0].payload
      };
    } catch (error) {
      console.error('Failed to get vector:', error.message);
      throw error;
    }
  }

  /**
   * Store incident memory
   */
  async storeIncidentMemory(incident) {
    const embeddingService = require('./embedding.service');
    
    // Create text representation
    const text = `
      Incident: ${incident.title}
      Type: ${incident.type}
      Severity: ${incident.severity}
      Description: ${incident.description}
      Root Cause: ${incident.rootCause}
      Resolution: ${incident.resolution}
      Date: ${incident.createdAt}
    `.trim();

    try {
      const vector = await embeddingService.generateEmbedding(text);

      return await this.addVectors([{
        id: incident._id?.toString() || `incident_${Date.now()}`,
        vector,
        payload: {
          type: 'incident',
          title: incident.title,
          type: incident.type,
          severity: incident.severity,
          description: incident.description,
          rootCause: incident.rootCause,
          resolution: incident.resolution,
          createdAt: incident.createdAt,
          projectId: incident.projectId
        }
      }]);
    } catch (error) {
      console.error('Failed to store incident memory:', error.message);
      throw error;
    }
  }

  /**
   * Find similar incidents
   */
  async findSimilarIncidents(query, options = {}) {
    const embeddingService = require('./embedding.service');
    
    try {
      const vector = await embeddingService.generateEmbedding(query);

      return await this.search(vector, {
        limit: options.limit || 5,
        filter: {
          must: [
            { key: 'type', match: { value: 'incident' } }
          ]
        },
        scoreThreshold: options.scoreThreshold || 0.7
      });
    } catch (error) {
      console.error('Failed to find similar incidents:', error.message);
      throw error;
    }
  }

  /**
   * Store analysis memory
   */
  async storeAnalysisMemory(analysis) {
    const embeddingService = require('./embedding.service');
    
    const text = `
      Analysis: ${analysis.errorType}
      Error: ${analysis.errorMessage}
      Root Cause: ${analysis.rootCause}
      Suggested Action: ${analysis.suggestedAction}
      Confidence: ${analysis.confidence}
      Date: ${analysis.createdAt}
    `.trim();

    try {
      const vector = await embeddingService.generateEmbedding(text);

      return await this.addVectors([{
        id: analysis._id?.toString() || `analysis_${Date.now()}`,
        vector,
        payload: {
          type: 'analysis',
          errorType: analysis.errorType,
          errorMessage: analysis.errorMessage,
          rootCause: analysis.rootCause,
          suggestedAction: analysis.suggestedAction,
          confidence: analysis.confidence,
          createdAt: analysis.createdAt,
          projectId: analysis.projectId,
          pipelineId: analysis.pipelineId
        }
      }]);
    } catch (error) {
      console.error('Failed to store analysis memory:', error.message);
      throw error;
    }
  }

  /**
   * Get collection info
   */
  async getCollectionInfo() {
    if (!this.client) {
      throw new Error('Vector store not initialized');
    }

    try {
      return await this.client.getCollection(this.collectionName);
    } catch (error) {
      console.error('Failed to get collection info:', error.message);
      return null;
    }
  }

  /**
   * Check if vector store is ready
   */
  isReady() {
    return this.client !== null;
  }
}

module.exports = new VectorStoreService();
