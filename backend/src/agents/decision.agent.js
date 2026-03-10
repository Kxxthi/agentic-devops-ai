/**
 * Enhanced Decision Agent
 * Makes decisions based on analysis results with AI and sophisticated rules
 */

const aiService = require('../services/ai.service');

const SEVERITY_LEVELS = {
  CRITICAL: 'CRITICAL',
  HIGH: 'HIGH', 
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
  INFO: 'INFO'
};

const ACTION_LEVELS = {
  INFO_ONLY: 'INFO_ONLY',
  SUGGEST_ONLY: 'SUGGEST_ONLY',
  AUTO_SAFE: 'AUTO_SAFE',
  AUTO_RESTRICTED: 'AUTO_RESTRICTED',
  MANUAL_APPROVAL: 'MANUAL_APPROVAL'
};

// Error type to severity mapping
const ERROR_SEVERITY_MAP = {
  TestFailure: SEVERITY_LEVELS.HIGH,
  FlakyTest: SEVERITY_LEVELS.LOW,
  BuildFailure: SEVERITY_LEVELS.HIGH,
  DependencyError: SEVERITY_LEVELS.MEDIUM,
  TimeoutError: SEVERITY_LEVELS.MEDIUM,
  MemoryError: SEVERITY_LEVELS.HIGH,
  NetworkError: SEVERITY_LEVELS.MEDIUM,
  PermissionError: SEVERITY_LEVELS.HIGH,
  ConfigurationError: SEVERITY_LEVELS.MEDIUM,
  SecurityError: SEVERITY_LEVELS.CRITICAL,
  DeploymentError: SEVERITY_LEVELS.HIGH,
  ValidationError: SEVERITY_LEVELS.LOW,
  Unknown: SEVERITY_LEVELS.INFO
};

// Auto-action rules
const AUTO_ACTION_RULES = [
  {
    errorTypes: ['FlakyTest'],
    minConfidence: 50,
    action: ACTION_LEVELS.AUTO_SAFE,
    reason: 'Flaky tests can be automatically re-run'
  },
  {
    errorTypes: ['ValidationError'],
    minConfidence: 70,
    action: ACTION_LEVELS.AUTO_SAFE,
    reason: 'Validation errors can be auto-fixed'
  },
  {
    errorTypes: ['TimeoutError'],
    minConfidence: 80,
    action: ACTION_LEVELS.AUTO_RESTRICTED,
    reason: 'Timeout errors may require configuration adjustment'
  },
  {
    errorTypes: ['TestFailure'],
    minConfidence: 90,
    action: ACTION_LEVELS.MANUAL_APPROVAL,
    reason: 'Test failures should be reviewed before retry'
  },
  {
    errorTypes: ['SecurityError'],
    minConfidence: 0,
    action: ACTION_LEVELS.MANUAL_APPROVAL,
    reason: 'Security issues require manual review'
  },
  {
    errorTypes: ['DependencyError'],
    minConfidence: 75,
    action: ACTION_LEVELS.AUTO_RESTRICTED,
    reason: 'Dependency issues may need version review'
  }
];

// Pattern recognition rules
const PATTERN_RULES = [
  {
    pattern: /flaky|intermittent|unstable/i,
    severity: SEVERITY_LEVELS.LOW,
    action: ACTION_LEVELS.AUTO_SAFE,
    reason: 'Pattern indicates flaky behavior'
  },
  {
    pattern: /out of memory|OOM|heap/i,
    severity: SEVERITY_LEVELS.HIGH,
    action: ACTION_LEVELS.MANUAL_APPROVAL,
    reason: 'Memory issues require investigation'
  },
  {
    pattern: /unauthorized|forbidden|authentication/i,
    severity: SEVERITY_LEVELS.CRITICAL,
    action: ACTION_LEVELS.MANUAL_APPROVAL,
    reason: 'Authentication issues require immediate attention'
  },
  {
    pattern: /timeout|timed out|connection/i,
    severity: SEVERITY_LEVELS.MEDIUM,
    action: ACTION_LEVELS.AUTO_RESTRICTED,
    reason: 'Timeout issues may be transient'
  }
];

/**
 * Get severity level for an error type
 */
function getSeverityLevel(errorType) {
  return ERROR_SEVERITY_MAP[errorType] || SEVERITY_LEVELS.INFO;
}

/**
 * Check if error matches any pattern
 */
function checkPatternMatch(errorMessage, patterns) {
  for (const rule of patterns) {
    if (rule.pattern.test(errorMessage)) {
      return rule;
    }
  }
  return null;
}

/**
 * Get auto-action based on error type and confidence
 */
function getAutoAction(errorType, confidence) {
  for (const rule of AUTO_ACTION_RULES) {
    if (rule.errorTypes.includes(errorType) && confidence >= rule.minConfidence) {
      return {
        action: rule.action,
        reason: rule.reason,
        autoActionAllowed: rule.action === ACTION_LEVELS.AUTO_SAFE
      };
    }
  }
  return null;
}

/**
 * Main decision function
 */
function makeDecision(analysis) {
  const { error_type, confidence, root_cause, suggested_action, affected_stage } = analysis;
  
  const trace = [];
  let severity = getSeverityLevel(error_type);
  
  let decision = {
    decision: "SUGGEST_ONLY",
    action_level: ACTION_LEVELS.SUGGEST_ONLY,
    auto_action_allowed: false,
    severity: severity,
    reason: "Default safe behavior",
    trace,
    recommended_action: suggested_action || "Review the error and take appropriate action"
  };

  // Rule 1: Confidence check
  trace.push("Rule 1: Checking confidence threshold (>= 80% for automation)");
  if (confidence >= 80) {
    trace.push("✓ Confidence threshold met");
  } else {
    decision.reason = `Low confidence (${confidence}%) - requiring human review`;
    decision.action_level = ACTION_LEVELS.SUGGEST_ONLY;
    trace.push(`✗ Confidence too low: ${confidence}%`);
    return decision;
  }

  // Rule 2: Check pattern matches
  if (root_cause) {
    trace.push("Rule 2: Checking pattern matches in root cause");
    const patternMatch = checkPatternMatch(root_cause, PATTERN_RULES);
    if (patternMatch) {
      trace.push(`✓ Pattern match found: ${patternMatch.reason}`);
      severity = patternMatch.severity;
      decision.severity = severity;
      decision.action_level = patternMatch.action;
      decision.reason = patternMatch.reason;
      decision.auto_action_allowed = patternMatch.action === ACTION_LEVELS.AUTO_SAFE;
      return decision;
    }
  }

  // Rule 3: Check auto-action rules
  trace.push("Rule 3: Checking auto-action rules");
  const autoAction = getAutoAction(error_type, confidence);
  if (autoAction) {
    trace.push(`✓ Auto-action matched: ${autoAction.reason}`);
    decision.action_level = autoAction.action;
    decision.reason = autoAction.reason;
    decision.auto_action_allowed = autoAction.autoActionAllowed;
    
    if (autoAction.action === ACTION_LEVELS.AUTO_SAFE) {
      decision.decision = "AUTO_ACTION_ALLOWED";
    } else if (autoAction.action === ACTION_LEVELS.MANUAL_APPROVAL) {
      decision.decision = "MANUAL_APPROVAL_REQUIRED";
    }
    return decision;
  }

  // Rule 4: Severity-based fallback
  trace.push("Rule 4: Applying severity-based fallback");
  switch (severity) {
    case SEVERITY_LEVELS.CRITICAL:
      decision.action_level = ACTION_LEVELS.MANUAL_APPROVAL;
      decision.reason = "Critical severity requires immediate attention";
      decision.auto_action_allowed = false;
      break;
    case SEVERITY_LEVELS.HIGH:
      decision.action_level = ACTION_LEVELS.SUGGEST_ONLY;
      decision.reason = "High severity - suggest action but require confirmation";
      decision.auto_action_allowed = false;
      break;
    case SEVERITY_LEVELS.MEDIUM:
      decision.action_level = ACTION_LEVELS.AUTO_RESTRICTED;
      decision.reason = "Medium severity - can suggest automatic action with approval";
      decision.auto_action_allowed = false;
      break;
    case SEVERITY_LEVELS.LOW:
    case SEVERITY_LEVELS.INFO:
    default:
      decision.action_level = ACTION_LEVELS.SUGGEST_ONLY;
      decision.reason = "Low severity - provide suggestions";
      decision.auto_action_allowed = false;
  }

  trace.push(`Applied severity rule: ${severity}`);
  return decision;
}

/**
 * Get all available error types
 */
function getErrorTypes() {
  return Object.keys(ERROR_SEVERITY_MAP);
}

/**
 * Get all severity levels
 */
function getSeverityLevels() {
  return Object.values(SEVERITY_LEVELS);
}

/**
 * Make AI-powered decision
 */
async function makeAIDecision(analysis) {
  const { error_type, confidence, root_cause, suggested_action, affected_stage, logs, error_message } = analysis;
  
  const trace = [];
  
  if (!aiService.isConfigured()) {
    console.log('AI service not configured, falling back to rule-based decision');
    return makeDecision(analysis);
  }
  
  try {
    trace.push('AI Decision: Using AI for intelligent decision making');
    
    const prompt = `You are an expert DevOps decision engine. Analyze the following CI/CD failure and provide a decision.

Failure Analysis:
- Error Type: ${error_type}
- Confidence: ${confidence}%
- Root Cause: ${root_cause || 'Unknown'}
- Affected Stage: ${affected_stage || 'Unknown'}
- Error Message: ${error_message || 'N/A'}
- Previous Suggestion: ${suggested_action || 'None'}

Based on this analysis, provide a decision in the following JSON format:
{
  "decision": "AUTO_ACTION_ALLOWED" | "SUGGEST_ONLY" | "MANUAL_APPROVAL_REQUIRED" | "AUTO_RESTRICTED",
  "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO",
  "reason": "A clear explanation",
  "recommended_action": "Specific action to take",
  "auto_action_allowed": true | false
}

Respond ONLY with valid JSON, no additional text.`;

    const response = await aiService.generateResponse(prompt, {
      systemPrompt: 'You are an expert DevOps decision engine.',
      temperature: 0.3,
      maxTokens: 500
    });
    
    let aiDecision;
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiDecision = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI decision response:', parseError.message);
      trace.push('AI Decision: Failed to parse AI response, falling back to rule-based');
      return makeDecision(analysis);
    }
    
    const validSeverities = Object.values(SEVERITY_LEVELS);
    const validActions = Object.values(ACTION_LEVELS);
    
    const normalizedDecision = {
      decision: validActions.includes(aiDecision.decision) ? aiDecision.decision : 'SUGGEST_ONLY',
      action_level: validActions.includes(aiDecision.action_level) ? aiDecision.action_level : aiDecision.decision || 'SUGGEST_ONLY',
      severity: validSeverities.includes(aiDecision.severity) ? aiDecision.severity : getSeverityLevel(error_type),
      reason: aiDecision.reason || 'AI decision',
      recommended_action: aiDecision.recommended_action || suggested_action || 'Review and take appropriate action',
      auto_action_allowed: aiDecision.auto_action_allowed === true,
      ai_powered: true,
      trace: trace
    };
    
    trace.push(`AI Decision: ${normalizedDecision.decision} - ${normalizedDecision.reason}`);
    console.log(`🤖 AI Decision: ${normalizedDecision.decision} (${normalizedDecision.severity})`);
    
    return normalizedDecision;
    
  } catch (error) {
    console.error('AI Decision error:', error.message);
    trace.push(`AI Decision error: ${error.message}, falling back to rule-based`);
    return makeDecision(analysis);
  }
}

/**
 * Main decision function with AI option
 */
async function makeDecisionWithAI(analysis, useAI = true) {
  if (useAI && aiService.isConfigured()) {
    return await makeAIDecision(analysis);
  }
  return makeDecision(analysis);
}

const AUTO_FIX_CONFIDENCE_THRESHOLD = 80;

/**
 * Decide on action based on analysis
 */
async function decide(analysis) {
  const decision = await makeDecisionWithAI(analysis, false);
  
  return {
    ...decision,
    action: decision.action_level || decision.decision,
    priority: getPriorityFromSeverity(decision.severity)
  };
}

/**
 * Get priority number from severity string
 */
function getPriorityFromSeverity(severity) {
  const priorityMap = {
    'critical': 1,
    'CRITICAL': 1,
    'high': 2,
    'HIGH': 2,
    'medium': 3,
    'MEDIUM': 3,
    'low': 4,
    'LOW': 4,
    'info': 5,
    'INFO': 5
  };
  return priorityMap[severity] || 3;
}

/**
 * Check if auto-fix should be applied
 */
function shouldAutoFix(analysis) {
  const confidence = analysis.confidence || 0;
  return confidence >= AUTO_FIX_CONFIDENCE_THRESHOLD;
}

module.exports = { 
  makeDecision,
  makeDecisionWithAI,
  makeAIDecision,
  getErrorTypes,
  getSeverityLevels,
  SEVERITY_LEVELS,
  ACTION_LEVELS,
  decide,
  shouldAutoFix
};
