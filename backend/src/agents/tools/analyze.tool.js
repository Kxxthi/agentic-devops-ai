/**
 * Analyze Tool
 * Analyzes logs, errors, and CI/CD failures using AI
 */

const aiService = require('../../services/ai.service');
const logAnalysisAgent = require('../logAnalysis.agent');

module.exports = {
  name: 'analyze',
  description: 'Analyze logs, errors, or CI/CD failures to identify root causes and suggest remediation steps. This is the primary tool for debugging issues.',
  category: 'analysis',
  requiresApproval: false,
  retryable: true,
  timeout: 120000,
  parameters: {
    type: 'object',
    properties: {
      type: {
        type: 'string',
        enum: ['logs', 'error', 'pipeline', 'incident', 'general'],
        description: 'Type of analysis to perform'
      },
      content: {
        type: 'string',
        description: 'Log content, error message, or data to analyze'
      },
      context: {
        type: 'object',
        description: 'Additional context for analysis (project, pipeline ID, etc.)'
      },
      depth: {
        type: 'string',
        enum: ['shallow', 'detailed', 'comprehensive'],
        description: 'Depth of analysis'
      }
    },
    required: ['type', 'content']
  },

  /**
   * Execute the analyze tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Analysis result
   */
  async execute(params, context) {
    const { type, content, context: analysisContext, depth } = params;
    
    console.log(`🔍 Analyzing ${type} with depth: ${depth || 'detailed'}`);

    try {
      let result;

      switch (type) {
        case 'logs':
        case 'error':
          // Use log analysis agent for log/error analysis
          result = await logAnalysisAgent.analyze({
            logs: content,
            errorType: analysisContext?.errorType,
            projectId: analysisContext?.projectId,
            pipelineId: analysisContext?.pipelineId
          });
          break;

        case 'pipeline':
          // Analyze pipeline configuration and history
          result = await this.analyzePipeline(content, analysisContext);
          break;

        case 'incident':
          // Analyze incident data
          result = await this.analyzeIncident(content, analysisContext);
          break;

        case 'general':
        default:
          // General AI analysis
          result = await this.generalAnalysis(content, analysisContext);
          break;
      }

      return {
        success: true,
        type,
        analysis: result.analysis,
        rootCause: result.rootCause,
        severity: result.severity,
        confidence: result.confidence,
        recommendations: result.recommendations || [],
        nextSteps: result.nextSteps || []
      };
    } catch (error) {
      console.error('Analyze tool error:', error);
      return {
        success: false,
        message: `Analysis failed: ${error.message}`,
        error: error.message
      };
    }
  },

  /**
   * Analyze pipeline configuration
   */
  async analyzePipeline(pipelineConfig, context) {
    const prompt = `Analyze this CI/CD pipeline configuration:

${JSON.stringify(pipelineConfig, null, 2)}

Context: ${JSON.stringify(context, null, 2)}

Provide:
1. Potential issues or bottlenecks
2. Optimization recommendations
3. Best practices violations
4. Security concerns`;

    const response = await aiService.generateResponse(prompt, {
      systemPrompt: 'You are an expert CI/CD engineer. Analyze pipeline configurations and provide actionable insights.',
      temperature: 0.3,
      maxTokens: 1000
    });

    return {
      analysis: response,
      recommendations: this.extractRecommendations(response)
    };
  },

  /**
   * Analyze incident data
   */
  async analyzeIncident(incidentData, context) {
    const prompt = `Analyze this incident data:

${JSON.stringify(incidentData, null, 2)}

Context: ${JSON.stringify(context, null, 2)}

Provide:
1. Root cause analysis
2. Impact assessment
3. Mitigation steps
4. Prevention recommendations`;

    const response = await aiService.generateResponse(prompt, {
      systemPrompt: 'You are an expert incident response engineer. Analyze incidents and provide actionable remediation steps.',
      temperature: 0.3,
      maxTokens: 1000
    });

    return {
      analysis: response,
      recommendations: this.extractRecommendations(response)
    };
  },

  /**
   * General AI analysis
   */
  async generalAnalysis(content, context) {
    const response = await aiService.generateResponse(content, {
      systemPrompt: 'You are an expert DevOps engineer. Analyze the provided content and provide insights, recommendations, and next steps.',
      temperature: 0.5,
      maxTokens: 1000
    });

    return {
      analysis: response,
      recommendations: this.extractRecommendations(response)
    };
  },

  /**
   * Extract recommendations from AI response
   */
  extractRecommendations(response) {
    const recommendations = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.match(/^\d+\.?\s+(recommend|suggest|action|step)/i)) {
        recommendations.push(line.replace(/^\d+\.?\s+/, '').trim());
      }
    }

    return recommendations.length > 0 ? recommendations : [response];
  }
};
