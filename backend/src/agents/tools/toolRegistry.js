/**
 * Tool Registry
 * Central registry for all available tools that AI agents can use
 */

const retryTool = require('./retry.tool');
const notifyTool = require('./notify.tool');
const analyzeTool = require('./analyze.tool');
const createIssueTool = require('./createIssue.tool');
const runCommandTool = require('./runCommand.tool');
const getHistoryTool = require('./getHistory.tool');
const searchLogsTool = require('./searchLogs.tool');

class ToolRegistry {
  constructor() {
    this.tools = new Map();
    this.registeredTools = [];
    this.initializeTools();
  }

  initializeTools() {
    // Register all available tools
    this.register(retryTool);
    this.register(notifyTool);
    this.register(analyzeTool);
    this.register(createIssueTool);
    this.register(runCommandTool);
    this.register(getHistoryTool);
    this.register(searchLogsTool);
  }

  /**
   * Register a tool with the registry
   * @param {Object} tool - Tool module with name, description, parameters, and execute function
   */
  register(tool) {
    if (!tool.name || !tool.description || !tool.parameters || !tool.execute) {
      throw new Error(`Invalid tool format: ${tool.name || 'unknown'}`);
    }

    this.tools.set(tool.name, {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
      execute: tool.execute,
      category: tool.category || 'general',
      requiresApproval: tool.requiresApproval || false,
      timeout: tool.timeout || 30000,
      retryable: tool.retryable || false
    });

    this.registeredTools.push(tool.name);
    console.log(`🔧 Tool registered: ${tool.name}`);
  }

  /**
   * Get a tool by name
   * @param {string} name - Tool name
   * @returns {Object|null} Tool definition or null if not found
   */
  getTool(name) {
    return this.tools.get(name) || null;
  }

  /**
   * Get all registered tools
   * @returns {Array} Array of tool definitions
   */
  getAllTools() {
    return Array.from(this.tools.values()).map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
      category: tool.category,
      requiresApproval: tool.requiresApproval
    }));
  }

  /**
   * Get tools by category
   * @param {string} category - Tool category
   * @returns {Array} Array of tools in the category
   */
  getToolsByCategory(category) {
    return Array.from(this.tools.values())
      .filter(tool => tool.category === category);
  }

  /**
   * Get tools that require approval before execution
   * @returns {Array} Array of tools requiring approval
   */
  getToolsRequiringApproval() {
    return Array.from(this.tools.values())
      .filter(tool => tool.requiresApproval);
  }

  /**
   * Execute a tool by name
   * @param {string} name - Tool name
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context (user, organization, etc.)
   * @returns {Promise<Object>} Tool execution result
   */
  async executeTool(name, params, context = {}) {
    const tool = this.getTool(name);
    
    if (!tool) {
      throw new Error(`Tool not found: ${name}`);
    }

    console.log(`⚡ Executing tool: ${name}`, { params, context });

    try {
      const result = await tool.execute(params, context);
      return {
        success: true,
        tool: name,
        result,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error(`❌ Tool execution error: ${name}`, error.message);
      return {
        success: false,
        tool: name,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Validate tool parameters against schema
   * @param {string} name - Tool name
   * @param {Object} params - Parameters to validate
   * @returns {Object} Validation result
   */
  validateParameters(name, params) {
    const tool = this.getTool(name);
    
    if (!tool) {
      return { valid: false, errors: [`Tool not found: ${name}`] };
    }

    const errors = [];
    const requiredParams = tool.parameters.required || [];

    // Check required parameters
    for (const param of requiredParams) {
      if (params[param] === undefined || params[param] === null) {
        errors.push(`Missing required parameter: ${param}`);
      }
    }

    // Validate parameter types
    for (const [key, value] of Object.entries(params)) {
      const paramSchema = tool.parameters.properties?.[key];
      if (paramSchema) {
        if (paramSchema.type === 'string' && typeof value !== 'string') {
          errors.push(`Parameter ${key} must be a string`);
        } else if (paramSchema.type === 'number' && typeof value !== 'number') {
          errors.push(`Parameter ${key} must be a number`);
        } else if (paramSchema.type === 'boolean' && typeof value !== 'boolean') {
          errors.push(`Parameter ${key} must be a boolean`);
        } else if (paramSchema.type === 'array' && !Array.isArray(value)) {
          errors.push(`Parameter ${key} must be an array`);
        } else if (paramSchema.type === 'object' && (typeof value !== 'object' || Array.isArray(value))) {
          errors.push(`Parameter ${key} must be an object`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get OpenAI function calling format for all tools
   * @returns {Array} Array of function definitions for OpenAI
   */
  getFunctionDefinitions() {
    return Array.from(this.tools.values()).map(tool => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters
      }
    }));
  }
}

// Export singleton instance
module.exports = new ToolRegistry();
