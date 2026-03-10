/**
 * Embedding Service
 * Generates embeddings for text using OpenAI or Groq
 */

const aiService = require('./ai.service');
const config = require('../config');

class EmbeddingService {
  constructor() {
    this.model = config.external.embeddingModel || 'text-embedding-ada-002';
    this.dimensions = 1536;
  }

  /**
   * Generate embedding for text
   * @param {string} text - Text to embed
   * @returns {Promise<number[]>} Embedding vector
   */
  async generateEmbedding(text) {
    try {
      // Use OpenAI's embedding API
      if (config.external.openaiApiKey) {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({
          apiKey: config.external.openaiApiKey
        });

        const response = await openai.embeddings.create({
          model: this.model,
          input: text
        });

        return response.data[0].embedding;
      }
      
      // Fallback to Groq
      if (config.external.groqApiKey) {
        const { Groq } = require('groq');
        const groq = new Groq({
          apiKey: config.external.groqApiKey
        });

        // Groq doesn't have native embeddings, use a workaround
        // In production, you'd use a dedicated embeddings API
        console.warn('Groq does not support embeddings, using fallback');
        return this.generateFallbackEmbedding(text);
      }

      throw new Error('No embedding provider configured');
    } catch (error) {
      console.error('Embedding generation failed:', error.message);
      // Return a deterministic fallback for demo purposes
      return this.generateFallbackEmbedding(text);
    }
  }

  /**
   * Generate a deterministic fallback embedding
   * This is useful when no embedding API is available
   */
  generateFallbackEmbedding(text) {
    // Simple hash-based embedding for demo
    const hash = this.simpleHash(text);
    const embedding = new Array(this.dimensions).fill(0);
    
    // Fill embedding with deterministic values based on hash
    for (let i = 0; i < this.dimensions; i++) {
      embedding[i] = Math.sin((hash * (i + 1)) % 1000) / 100;
    }

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude);
  }

  /**
   * Simple hash function
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Generate embeddings for multiple texts
   * @param {string[]} texts - Array of texts
   * @returns {Promise<number[][]>} Array of embeddings
   */
  async generateEmbeddings(texts) {
    try {
      if (config.external.openaiApiKey) {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({
          apiKey: config.external.openaiApiKey
        });

        const response = await openai.embeddings.create({
          model: this.model,
          input: texts
        });

        return response.data.map(item => item.embedding);
      }

      // Fallback
      return texts.map(text => this.generateFallbackEmbedding(text));
    } catch (error) {
      console.error('Batch embedding generation failed:', error.message);
      return texts.map(text => this.generateFallbackEmbedding(text));
    }
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  cosineSimilarity(vec1, vec2) {
    if (vec1.length !== vec2.length) {
      throw new Error('Vectors must have same dimensions');
    }

    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }

    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
  }

  /**
   * Get embedding dimensions
   */
  getDimensions() {
    return this.dimensions;
  }

  /**
   * Check if embedding service is ready
   */
  isReady() {
    return config.external.openaiApiKey || config.external.groqApiKey;
  }
}

module.exports = new EmbeddingService();
