/**
 * Tool Executor
 * Executes tools requested by AI with proper validation and approval flow
 */

const toolRegistry = require('./tools/toolRegistry');
const { v4: uuidv4 } = require('uuid');

class ToolExecutor {
  constructor() {
    this.pendingApprovals = new Map();
    this.executionHistory = [];
  }

  /**
   * Execute tools from AI response
   * @param {Array} toolCalls - Array of tool calls from AI
   * @param {Object} context - Execution context (user, organization, etc.)
   * @returns {Promise<Array>} Array of tool results
   */
  async executeTools(toolCalls, context = {}) {
    const results = [];

    for (const toolCall of toolCalls) {
      const result = await this.executeToolCall(toolCall, context);
      results.push(result);
      
      // Record in history
      this.executionHistory.push({
        id: uuidv4(),
        tool: toolCall.name,
        params: toolCall.arguments,
        result,
        context: {
          userId: context.userId,
          organizationId: context.organizationId,
          timestamp: new Date().toISOString()
        }
      });
    }

    return results;
  }

  /**
   * Execute a single tool call
   */
  async executeToolCall(toolCall, context) {
    const { name, arguments: args } = toolCall;
    
    console.log(`🔧 Executing tool: ${name}`);

    // Validate tool exists
    const tool = toolRegistry.getTool(name);
    if (!tool) {
      return {
        success: false,
        tool: name,
        error: `Tool not found: ${name}`
      };
    }

    // Validate parameters
    const validation = toolRegistry.validateParameters(name, args);
    if (!validation.valid) {
      return {
        success: false,
        tool: name,
        error: `Parameter validation failed: ${validation.errors.join(', ')}`,
        validationErrors: validation.errors
      };
    }

    // Check if approval is required
    if (tool.requiresApproval) {
      const approvalResult = await this.checkApproval(name, args, context);
      if (!approvalResult.approved) {
        return {
          success: false,
          tool: name,
          error: 'Approval required but not granted',
          approvalId: approvalResult.approvalId
        };
      }
    }

    // Execute tool with timeout
    try {
      const result = await this.executeWithTimeout(
        () => toolRegistry.executeTool(name, args, context),
        tool.timeout
      );

      return result;
    } catch (error) {
      console.error(`❌ Tool execution failed: ${name}`, error);
      return {
        success: false,
        tool: name,
        error: error.message,
        timedOut: error.message.includes('timeout')
      };
    }
  }

  /**
   * Execute function with timeout
   */
  executeWithTimeout(fn, timeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Tool execution timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      fn()
        .then(result => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch(error => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  /**
   * Check if tool requires approval
   */
  async checkApproval(toolName, args, context) {
    // In production, this would integrate with an approval workflow
    // For now, auto-approve for demo purposes
    // TODO: Integrate with actual approval system
    
    const approvalId = uuidv4();
    
    // Simulate approval check (always approve for now)
    // In production, this would:
    // 1. Create an approval request
    // 2. Send notification to user
    // 3. Wait for approval
    // 4. Return result based on approval
    
    return {
      approved: true,
      approvalId,
      autoApproved: true
    };
  }

  /**
   * Get pending approvals
   */
  getPendingApprovals(userId) {
    const approvals = [];
    for (const [id, approval] of this.pendingApprovals) {
      if (approval.userId === userId && approval.status === 'pending') {
        approvals.push({ id, ...approval });
      }
    }
    return approvals;
  }

  /**
   * Approve or reject a pending tool execution
   */
  async respondToApproval(approvalId, approved, userId, reason) {
    const approval = this.pendingApprovals.get(approvalId);
    
    if (!approval) {
      throw new Error('Approval not found');
    }

    if (approval.userId !== userId) {
      throw new Error('Not authorized to respond to this approval');
    }

    approval.status = approved ? 'approved' : 'rejected';
    approval.respondedAt = new Date().toISOString();
    approval.reason = reason;

    // Execute if approved
    if (approved) {
      try {
        const result = await toolRegistry.executeTool(
          approval.toolName,
          approval.args,
          approval.context
        );
        approval.result = result;
      } catch (error) {
        approval.error = error.message;
      }
    }

    return approval;
  }

  /**
   * Get execution history
   */
  getHistory(limit = 50, offset = 0) {
    return this.executionHistory
      .slice()
      .reverse()
      .slice(offset, offset + limit);
  }

  /**
   * Get tool definitions for AI
   */
  getToolDefinitions() {
    return toolRegistry.getFunctionDefinitions();
  }

  /**
   * Get available tools
   */
  getAvailableTools() {
    return toolRegistry.getAllTools();
  }
}

// Export singleton instance
module.exports = new ToolExecutor();
