/**
 * AI Service
 * Provides AI integration with OpenRouter/Groq with circuit breaker protection
 * Includes function calling support for tool execution
 */

const Groq = require('groq');
const OpenAI = require('openai');
const config = require('../config');
const { circuitBreaker } = require('../utils/circuitBreaker');
const toolExecutor = require('../agents/toolExecutor');

class AIService {
  constructor() {
    this.groqClient = null;
    this.openaiClient = null;
    this.provider = null;
    this.initializeClients();
  }

  initializeClients() {
    // Initialize Groq client
    if (config.external.groqApiKey) {
      this.groqClient = new Groq({
        apiKey: config.external.groqApiKey,
      });
      this.provider = 'groq';
    }

    // Initialize OpenAI client (for OpenRouter)
    if (config.external.openrouterApiKey) {
      this.openaiClient = new OpenAI({
        apiKey: config.external.openrouterApiKey,
        baseURL: config.external.openrouterApiUrl || 'https://openrouter.ai/api/v1',
      });
      // Prefer OpenRouter if both are configured
      if (config.external.groqApiKey) {
        this.provider = 'openrouter';
      }
    }

    // Default to Groq if no provider specified
    if (!this.provider && config.external.groqApiKey) {
      this.provider = 'groq';
    }
  }

  /**
   * Execute AI call with circuit breaker protection
   */
  async executeWithCircuitBreaker(provider, fn) {
    const breakerName = `ai-${provider}`;
    
    return circuitBreaker.execute(
      breakerName,
      async () => {
        return await fn();
      },
      {
        failureThreshold: 5,
        resetTimeoutMs: 30000,
        onOpen: (breaker) => {
          console.error(`🚫 AI Service [${provider}] circuit breaker opened`);
        },
        onClose: (breaker) => {
          console.log(`✅ AI Service [${provider}] circuit breaker closed`);
        },
      }
    );
  }

  /**
   * Get the current AI provider
   */
  getProvider() {
    return this.provider || 'none';
  }

  /**
   * Check if AI is configured
   */
  isConfigured() {
    return this.groqClient !== null || this.openaiClient !== null;
  }

  /**
   * Send a chat completion request with circuit breaker protection
   */
  async chatCompletion(messages, options = {}) {
    const { model, temperature, max_tokens } = options;

    if (!this.isConfigured()) {
      throw new Error('AI provider not configured. Please set GROQ_API_KEY or OPENROUTER_API_KEY');
    }

    try {
      if (this.provider === 'openrouter' && this.openaiClient) {
        return await this.executeWithCircuitBreaker('openrouter', async () => {
          return await this.openaiClient.chat.completions.create({
            model: model || config.external.openrouterModel || 'meta-llama/llama-3.1-8b-instruct',
            messages,
            temperature: temperature ?? 0.7,
            max_tokens: max_tokens ?? 1024,
          });
        });
      } else if (this.groqClient) {
        return await this.executeWithCircuitBreaker('groq', async () => {
          return await this.groqClient.chat.completions.create({
            model: model || config.external.groqModel || 'mixtral-8x7b-32768',
            messages,
            temperature: temperature ?? 0.7,
            max_tokens: max_tokens ?? 1024,
          });
        });
      }
      throw new Error('No AI client available');
    } catch (error) {
      console.error('AI Service Error:', error.message);
      throw error;
    }
  }

  /**
   * Send a chat completion request WITH function calling support
   */
  async chatCompletionWithTools(messages, options = {}) {
    const { model, temperature, max_tokens, tools, tool_choice } = options;

    if (!this.isConfigured()) {
      throw new Error('AI provider not configured. Please set GROQ_API_KEY or OPENROUTER_API_KEY');
    }

    const functionTools = tools || toolExecutor.getToolDefinitions();
    
    if (!functionTools || functionTools.length === 0) {
      return this.chatCompletion(messages, options);
    }

    try {
      if (this.provider === 'openrouter' && this.openaiClient) {
        return await this.executeWithCircuitBreaker('openrouter', async () => {
          return await this.openaiClient.chat.completions.create({
            model: model || config.external.openrouterModel || 'meta-llama/llama-3.1-8b-instruct',
            messages,
            tools: functionTools,
            tool_choice: tool_choice || 'auto',
            temperature: temperature ?? 0.7,
            max_tokens: max_tokens ?? 2048,
          });
        });
      } else if (this.groqClient) {
        console.log('⚠️ Groq does not support function calling, using regular chat');
        return this.chatCompletion(messages, options);
      }
      throw new Error('No AI client available');
    } catch (error) {
      console.error('AI Service Error:', error.message);
      throw error;
    }
  }

  /**
   * Process chat with automatic tool execution
   */
  async chatWithTools(messages, context = {}) {
    const options = {
      temperature: context.temperature || 0.7,
      max_tokens: context.maxTokens || 2048,
    };

    const response = await this.chatCompletionWithTools(messages, options);
    const message = response.choices[0]?.message;

    if (message.tool_calls && message.tool_calls.length > 0) {
      console.log(`🔧 AI requested ${message.tool_calls.length} tool call(s)`);
      
      const conversationWithTools = [
        ...messages,
        message
      ];

      const toolResults = await toolExecutor.executeTools(
        message.tool_calls,
        context
      );

      for (let i = 0; i < toolResults.length; i++) {
        conversationWithTools.push({
          role: 'tool',
          tool_call_id: message.tool_calls[i].id,
          content: JSON.stringify(toolResults[i])
        });
      }

      const finalResponse = await this.chatCompletion(conversationWithTools, {
        temperature: options.temperature,
        max_tokens: options.max_tokens,
      });

      return {
        message: finalResponse.choices[0]?.message?.content,
        toolCalls: message.tool_calls,
        toolResults,
        provider: this.provider,
        requiresApproval: toolResults.some(r => r.requiresApproval)
      };
    }

    return {
      message: message.content,
      toolCalls: [],
      toolResults: [],
      provider: this.provider
    };
  }

  /**
   * Generate a response from the AI
   */
  async generateResponse(prompt, context = {}) {
    const messages = [
      {
        role: 'system',
        content: context.systemPrompt || 'You are an AI assistant for DevOps automation. Help with CI/CD, monitoring, and incident response.'
      },
      {
        role: 'user',
        content: prompt
      }
    ];

    if (context.previousMessages) {
      messages.splice(1, 0, ...context.previousMessages);
    }

    const response = await this.chatCompletion(messages, {
      temperature: context.temperature,
      max_tokens: context.maxTokens
    });

    return response.choices[0]?.message?.content || '';
  }

  /**
   * Analyze log data and provide insights
   */
  async analyzeLogs(logs, analysisType = 'error') {
    const prompt = `Analyze the following ${analysisType} logs and provide:
1. Root cause identification
2. Severity assessment
3. Suggested remediation steps
4. Prevention recommendations

Logs:
${logs}`;

    return await this.generateResponse(prompt, {
      systemPrompt: 'You are an expert DevOps engineer analyzing log data. Provide detailed, actionable insights.'
    });
  }

  /**
   * Suggest CI/CD pipeline improvements
   */
  async suggestPipelineImprovements(pipelineConfig, failureHistory) {
    const prompt = `Analyze this CI/CD pipeline configuration and failure history, then suggest improvements:

Pipeline Config:
${JSON.stringify(pipelineConfig, null, 2)}

Failure History:
${failureHistory}`;

    return await this.generateResponse(prompt, {
      systemPrompt: 'You are an expert CI/CD engineer. Analyze pipelines and suggest optimizations for reliability, speed, and maintainability.'
    });
  }

  /**
   * Generate automation recommendations
   */
  async generateAutomationRecommendations(metrics, incidents) {
    const prompt = `Based on the following metrics and incidents, recommend automation opportunities:

Metrics:
${JSON.stringify(metrics, null, 2)}

Incidents:
${incidents}`;

    return await this.generateResponse(prompt, {
      systemPrompt: 'You are a DevOps automation expert. Recommend processes that can be automated to reduce manual work and improve reliability.'
    });
  }

  /**
   * Assist with chat/conversational queries
   */
  async chat(message, conversationHistory = []) {
    const messages = conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
    
    messages.push({ role: 'user', content: message });

    const response = await this.chatCompletion(messages);
    return {
      message: response.choices[0]?.message?.content || '',
      provider: this.provider
    };
  }
}

// Export singleton instance
module.exports = new AIService();
