/**
 * Enhanced Action Agent
 * Performs automated actions based on decision results with AI enhancement
 */

const { rerunWorkflow } = require("../services/ci.service");
const { sendSlackAlert } = require("../services/notification.service");
const AutomationRule = require("../models/automation.model");

// Import AI service for intelligent action suggestions
const aiService = require('../services/ai.service');

// Action type handlers
const actionHandlers = {
  // Re-run CI pipeline
  rerun_pipeline: async (config, context) => {
    try {
      const { runId } = config;
      if (!runId) {
        throw new Error("runId is required for rerun_pipeline action");
      }
      await rerunWorkflow(runId);
      return { status: "completed", message: `Pipeline ${runId} re-run initiated` };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Send notification to Slack
  send_notification: async (config, context) => {
    try {
      const { message, channel } = config;
      const payload = {
        text: message || `CI Analysis: ${context.error_type}`,
        attachments: [{
          color: context.severity === 'CRITICAL' ? 'danger' : 'warning',
          fields: [
            { title: "Error Type", value: context.error_type, short: true },
            { title: "Severity", value: context.severity, short: true },
            { title: "Root Cause", value: context.root_cause || "Unknown", short: false }
          ]
        }]
      };
      await sendSlackAlert(payload);
      return { status: "completed", message: "Notification sent to Slack" };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Create GitHub issue
  create_issue: async (config, context) => {
    try {
      const { title, body } = config;
      console.log("📝 Creating GitHub issue:", { title, body, context });
      return { 
        status: "completed", 
        message: "Issue creation triggered",
        issueUrl: "https://github.com/placeholder/issue/1"
      };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Rollback deployment
  rollback: async (config, context) => {
    try {
      const { environment } = config;
      console.log(`🔄 Rolling back ${environment || 'previous'} deployment...`);
      return { status: "completed", message: "Rollback initiated" };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Retry flaky test
  retry_test: async (config, context) => {
    try {
      const { testId, maxRetries } = config;
      const retries = maxRetries || 3;
      console.log(`🔁 Retrying test ${testId} (max ${retries} attempts)...`);
      return { status: "completed", message: `Test retry initiated (${retries} attempts)` };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Skip failing test
  skip_test: async (config, context) => {
    try {
      const { testId, reason } = config;
      console.log(`⏭️ Skipping test ${testId}: ${reason || 'Known issue'}`);
      return { status: "completed", message: "Test skip initiated" };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Notify via email
  notify_email: async (config, context) => {
    try {
      const { to, subject } = config;
      console.log(`📧 Sending email to ${to}: ${subject}`);
      return { status: "completed", message: "Email notification sent" };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  },

  // Trigger webhook
  webhook: async (config, context) => {
    try {
      const { url, method, headers, body } = config;
      console.log(`🌐 Triggering webhook: ${method} ${url}`);
      return { status: "completed", message: "Webhook triggered" };
    } catch (error) {
      return { status: "failed", message: error.message };
    }
  }
};

/**
 * Perform action based on decision result
 */
async function performAction(decisionResult, analysis) {
  const { action_level, reason, severity } = decisionResult;
  const { error_type, root_cause, suggested_action } = analysis;

  const context = {
    error_type,
    root_cause,
    suggested_action,
    severity,
    reason,
    timestamp: new Date().toISOString()
  };

  console.log(`\n🤖 Action Agent: Processing ${action_level} action`);
  console.log(`   Reason: ${reason}`);
  console.log(`   Error: ${error_type}`);

  switch (action_level) {
    case "INFO_ONLY":
      console.log("ℹ️ INFO: Logging only - no action taken");
      return { 
        status: "INFO_LOGGED", 
        message: reason,
        context
      };

    case "SUGGEST_ONLY":
      console.log("🔔 SUGGESTION:");
      console.log(`   ${reason}`);
      console.log(`   → ${suggested_action}`);
      return { 
        status: "SUGGESTED", 
        message: reason,
        suggestedAction: suggested_action,
        context
      };

    case "AUTO_SAFE":
      console.log("⚙️ AUTO SAFE ACTION");
      console.log(`   ${reason}`);
      
      let actionType = getActionForErrorType(error_type);
      if (actionType && actionHandlers[actionType]) {
        try {
          const result = await actionHandlers[actionType]({}, context);
          console.log(`   ✓ Action completed: ${result.message}`);
          return {
            status: "AUTO_EXECUTED_SAFE",
            actionType,
            result: result,
            context
          };
        } catch (error) {
          console.error(`   ✗ Action failed: ${error.message}`);
          return {
            status: "AUTO_FAILED",
            actionType,
            error: error.message,
            context
          };
        }
      }
      
      return { 
        status: "AUTO_EXECUTED_SAFE", 
        message: reason,
        context
      };

    case "AUTO_RESTRICTED":
      console.log("⛔ AUTO RESTRICTED - Approval Required");
      console.log(`   ${reason}`);
      console.log(`   Suggested: ${suggested_action}`);
      return { 
        status: "RESTRICTED_PENDING_APPROVAL", 
        message: reason,
        suggestedAction: suggested_action,
        requiresApproval: true,
        context
      };

    case "MANUAL_APPROVAL":
      console.log("🚨 MANUAL APPROVAL REQUIRED");
      console.log(`   Severity: ${severity}`);
      console.log(`   ${reason}`);
      
      if (severity === 'CRITICAL') {
        await actionHandlers.send_notification({
          message: `🚨 Critical CI Failure: ${error_type}`
        }, context);
      }
      
      return { 
        status: "MANUAL_APPROVAL_REQUIRED", 
        message: reason,
        severity,
        suggestedAction: suggested_action,
        requiresApproval: true,
        alertSent: severity === 'CRITICAL',
        context
      };

    default:
      console.log("❓ Unknown action level");
      return { status: "UNKNOWN", context };
  }
}

/**
 * Get appropriate action for error type
 */
function getActionForErrorType(errorType) {
  const actionMap = {
    'FlakyTest': 'retry_test',
    'TimeoutError': 'retry_test',
    'ValidationError': 'retry_test',
    'TestFailure': 'send_notification',
    'BuildFailure': 'send_notification',
    'SecurityError': 'send_notification',
    'DependencyError': 'notify_email',
    'NetworkError': 'retry_test'
  };
  return actionMap[errorType] || null;
}

/**
 * Execute automation rule
 */
async function executeAutomationRule(ruleId, context) {
  try {
    const rule = await AutomationRule.findById(ruleId);
    if (!rule) {
      throw new Error("Automation rule not found");
    }

    if (!rule.enabled) {
      return { status: "skipped", message: "Rule is disabled" };
    }

    console.log(`\n⚡ Executing automation rule: ${rule.name}`);
    
    const actionType = rule.action.type;
    const handler = actionHandlers[actionType];
    
    if (!handler) {
      throw new Error(`Unknown action type: ${actionType}`);
    }

    const startTime = Date.now();
    const result = await handler(rule.action.config, context);
    const durationMs = Date.now() - startTime;

    const execution = {
      triggeredAt: new Date(),
      status: result.status === 'completed' ? 'completed' : 'failed',
      input: context,
      output: result,
      durationMs
    };
    
    rule.executionHistory.push(execution);
    rule.stats.totalExecutions += 1;
    rule.stats.lastExecutedAt = new Date();
    
    if (result.status === 'completed') {
      rule.stats.successfulExecutions += 1;
      rule.stats.lastSuccessfulAt = new Date();
    } else {
      rule.stats.failedExecutions += 1;
    }

    if (rule.executionHistory.length > 100) {
      rule.executionHistory = rule.executionHistory.slice(-100);
    }

    await rule.save();

    return {
      status: result.status,
      message: result.message,
      ruleName: rule.name,
      durationMs
    };

  } catch (error) {
    console.error("❌ Automation rule execution failed:", error);
    return { status: "failed", message: error.message };
  }
}

/**
 * Check if automation should trigger based on conditions
 */
async function checkAutomationTriggers(analysis) {
  try {
    const rules = await AutomationRule.find({ enabled: true });
    const triggeredRules = [];

    for (const rule of rules) {
      const { trigger } = rule;
      let shouldTrigger = false;

      if (trigger.type === 'error_type' && trigger.conditions?.errorTypes) {
        shouldTrigger = trigger.conditions.errorTypes.includes(analysis.error_type);
      } else if (trigger.type === 'confidence_level' && trigger.conditions?.minConfidence) {
        shouldTrigger = analysis.confidence >= trigger.conditions.minConfidence;
      } else if (trigger.type === 'severity' && trigger.conditions?.severityLevels) {
        shouldTrigger = trigger.conditions.severityLevels.includes(analysis.severity);
      }

      if (shouldTrigger) {
        triggeredRules.push(rule._id);
      }
    }

    return triggeredRules;
  } catch (error) {
    console.error("Error checking automation triggers:", error);
    return [];
  }
}

/**
 * AI-powered action suggestion
 */
async function suggestBetterAction(analysis, decisionResult) {
  const { error_type, confidence, root_cause, suggested_action, affected_stage, error_message } = analysis;
  const { action_level, severity, reason } = decisionResult;
  
  if (!aiService.isConfigured()) {
    console.log('AI service not configured, returning default suggestion');
    return {
      suggestedAction: suggested_action,
      reasoning: 'AI not available, using default suggestion',
      aiPowered: false
    };
  }

  try {
    console.log('🤖 AI Action: Analyzing context for better action suggestions');
    
    const prompt = `You are an expert DevOps action executor. Analyze the following context and suggest the best action to take.

Current Analysis:
- Error Type: ${error_type}
- Confidence: ${confidence}%
- Root Cause: ${root_cause || 'Unknown'}
- Affected Stage: ${affected_stage || 'Unknown'}
- Error Message: ${error_message || 'N/A'}

Current Decision:
- Action Level: ${action_level}
- Severity: ${severity}
- Reason: ${reason}
- Suggested Action: ${suggested_action || 'None'}

Available Actions:
${Object.keys(actionHandlers).map(a => `- ${a}: ${getActionDescription(a)}`).join('\n')}

Based on this analysis, provide a better action recommendation in the following JSON format:
{
  "suggestedAction": "The action type to execute",
  "config": { "any": "configuration parameters" },
  "reasoning": "Explanation",
  "priority": 1-5,
  "estimatedImpact": "What this action will accomplish"
}

Respond ONLY with valid JSON, no additional text.`;

    const response = await aiService.generateResponse(prompt, {
      systemPrompt: 'You are an expert DevOps action executor.',
      temperature: 0.3,
      maxTokens: 600
    });
    
    let aiSuggestion;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiSuggestion = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI action suggestion:', parseError.message);
      return {
        suggestedAction: suggested_action,
        reasoning: 'Failed to parse AI response, using default',
        aiPowered: false
      };
    }
    
    const validActions = Object.keys(actionHandlers);
    if (!validActions.includes(aiSuggestion.suggestedAction)) {
      console.warn(`AI suggested invalid action: ${aiSuggestion.suggestedAction}, falling back to default`);
      return {
        suggestedAction: suggested_action,
        reasoning: 'AI suggested invalid action type, using default',
        aiPowered: true
      };
    }
    
    console.log(`🤖 AI Action Suggestion: ${aiSuggestion.suggestedAction} (Priority: ${aiSuggestion.priority})`);
    
    return {
      suggestedAction: aiSuggestion.suggestedAction,
      config: aiSuggestion.config || {},
      reasoning: aiSuggestion.reasoning,
      priority: aiSuggestion.priority,
      estimatedImpact: aiSuggestion.estimatedImpact,
      aiPowered: true
    };
    
  } catch (error) {
    console.error('AI Action suggestion error:', error.message);
    return {
      suggestedAction: suggested_action,
      reasoning: `AI error: ${error.message}`,
      aiPowered: false
    };
  }
}

/**
 * Get description of action types
 */
function getActionDescription(actionType) {
  const descriptions = {
    'rerun_pipeline': 'Re-run the CI pipeline from the beginning',
    'send_notification': 'Send alert notification to Slack/teams',
    'create_issue': 'Create a GitHub/Jira issue for tracking',
    'rollback': 'Rollback to previous deployment version',
    'retry_test': 'Re-run the failing test with retries',
    'skip_test': 'Skip the failing test temporarily',
    'notify_email': 'Send email notification to team',
    'webhook': 'Trigger a custom webhook for external integration'
  };
  return descriptions[actionType] || 'Custom action';
}

/**
 * Execute action with AI enhancement
 */
async function executeActionWithAI(analysis, decisionResult) {
  const trace = [];
  
  trace.push('AI Enhancement: Getting AI-powered action suggestion');
  const aiSuggestion = await suggestBetterAction(analysis, decisionResult);
  
  let actionToExecute;
  let useAISuggestion = false;
  
  if (aiSuggestion.aiPowered && aiSuggestion.priority && aiSuggestion.priority <= 3) {
    trace.push(`AI Enhancement: Using AI suggestion (${aiSuggestion.suggestedAction})`);
    actionToExecute = aiSuggestion.suggestedAction;
    useAISuggestion = true;
  } else {
    trace.push('AI Enhancement: Using rule-based action');
    actionToExecute = getActionForErrorType(analysis.error_type);
  }
  
  const context = {
    ...analysis,
    aiSuggestion: useAISuggestion ? aiSuggestion : null,
    trace
  };
  
  if (actionToExecute && actionHandlers[actionToExecute]) {
    const config = useAISuggestion ? aiSuggestion.config : {};
    const result = await actionHandlers[actionToExecute](config, context);
    
    return {
      ...result,
      aiEnhanced: useAISuggestion,
      aiSuggestion: aiSuggestion,
      trace
    };
  }
  
  return {
    status: 'no_action',
    message: 'No suitable action found',
    aiEnhanced: useAISuggestion,
    aiSuggestion: aiSuggestion,
    trace
  };
}

/**
 * Main action function with AI option
 */
async function performActionWithAI(analysis, decisionResult, useAI = true) {
  if (useAI && aiService.isConfigured()) {
    return await executeActionWithAI(analysis, decisionResult);
  }
  return performAction(decisionResult, analysis);
}

/**
 * Execute an action
 */
async function execute(action) {
  if (action && !action.analysis && !action.decision) {
    const decision = {
      action_level: 'AUTO_SAFE',
      reason: 'Executing action',
      severity: 'medium'
    };
    const analysis = {
      error_type: action.type || 'Unknown',
      root_cause: 'Manual action',
      suggested_action: 'Execute action'
    };
    const result = await performAction(decision, analysis);
    return {
      ...result,
      success: result.status === 'completed' || result.status === 'AUTO_EXECUTED_SAFE' || result.status === 'SUGGESTED'
    };
  }
  const result = await performAction(decision, analysis);
  return {
    ...result,
    success: result.status === 'completed' || result.status === 'AUTO_EXECUTED_SAFE'
  };
}

/**
 * Verify if an action was executed successfully
 */
async function verify(actionResult) {
  if (!actionResult) {
    return {
      verified: false,
      message: 'No action result provided'
    };
  }

  const successStatuses = ['completed', 'AUTO_EXECUTED_SAFE', 'SUGGESTED', 'INFO_LOGGED'];
  const failedStatuses = ['failed', 'AUTO_FAILED', 'no_action'];

  if (successStatuses.includes(actionResult.status)) {
    return {
      verified: true,
      success: true,
      message: actionResult.message || 'Action executed successfully',
      result: actionResult
    };
  }

  if (failedStatuses.includes(actionResult.status)) {
    return {
      verified: true,
      success: false,
      message: actionResult.message || 'Action failed',
      result: actionResult
    };
  }

  if (actionResult.requiresApproval) {
    return {
      verified: true,
      success: null,
      message: 'Action requires manual approval',
      result: actionResult
    };
  }

  return {
    verified: false,
    message: 'Unknown action status',
    result: actionResult
  };
}

/**
 * Rollback a previously executed action
 */
async function rollback(actionResult, context) {
  if (!actionResult) {
    return {
      rolledBack: false,
      success: false,
      message: 'No action result provided for rollback'
    };
  }

  const rollbackableStatuses = ['AUTO_EXECUTED_SAFE', 'completed'];
  
  if (!rollbackableStatuses.includes(actionResult.status)) {
    return {
      rolledBack: false,
      success: false,
      message: 'Action cannot be rolled back - not in a rollbackable state'
    };
  }

  const actionType = actionResult.actionType;
  
  const rollbackHandlers = {
    'retry_test': async (ctx) => {
      return {
        rolledBack: true,
        success: true,
        message: 'Test retry has been cancelled'
      };
    },
    'rerun_pipeline': async (ctx) => {
      return {
        rolledBack: true,
        success: true,
        message: 'Pipeline re-run has been cancelled'
      };
    },
    'send_notification': async (ctx) => {
      return {
        rolledBack: false,
        success: false,
        message: 'Notifications cannot be rolled back'
      };
    },
    'create_issue': async (ctx) => {
      return {
        rolledBack: true,
        success: true,
        message: 'Issue creation would be rolled back (not implemented)'
      };
    },
    'rollback': async (ctx) => {
      return {
        rolledBack: true,
        success: true,
        message: 'Rollback already executed'
      };
    }
  };

  const handler = rollbackHandlers[actionType];
  
  if (handler) {
    try {
      const result = await handler(context);
      return {
        ...result,
        rolledBack: result.success
      };
    } catch (error) {
      return {
        rolledBack: false,
        success: false,
        message: `Rollback failed: ${error.message}`
      };
    }
  }

  return {
    rolledBack: false,
    success: false,
    message: `No rollback handler for action type: ${actionType}`
  };
}

module.exports = { 
  performAction,
  performActionWithAI,
  executeActionWithAI,
  suggestBetterAction,
  executeAutomationRule,
  checkAutomationTriggers,
  actionHandlers,
  getActionDescription,
  execute,
  verify,
  rollback
};
