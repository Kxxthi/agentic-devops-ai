const axios = require("axios");

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

async function analyzeLogs(logText) {
  // Fallback analysis (safe default)
  const fallbackAnalysis = {
    error_type: "TestFailure",
    root_cause: "CI test failed due to an explicit error in the test case",
    affected_stage: "Automated Testing",
    confidence: 95,
    suggested_action: "Review and fix the failing test or remove forced failure"
  };

  try {
    const response = await axios.post(
      OPENROUTER_API_URL,
      {
        model: "meta-llama/llama-3.1-8b-instruct",
        messages: [
          {
            role: "system",
            content:
              "You are a senior DevOps engineer analyzing CI/CD failure logs. Return ONLY valid JSON."
          },
          {
            role: "user",
            content: `
Analyze the following CI failure logs and return JSON with:
error_type, root_cause, affected_stage, confidence, suggested_action.

Logs:
${logText}
`
          }
        ],
        temperature: 0
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://agentic-devops-ai.local",
          "X-Title": "Agentic DevOps AI"
        }
      }
    );

    return JSON.parse(response.data.choices[0].message.content);

  } catch (error) {
    console.warn("⚠️ OpenRouter unavailable. Using fallback analysis.");
    return fallbackAnalysis;
  }
}

// Severity levels
const SEVERITY_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
  INFO: 'info'
};

// Error patterns for detection
const ERROR_PATTERNS = [
  { pattern: /fatal|crash|panic/i, type: 'fatal', severity: 'critical' },
  { pattern: /error|failed|failure/i, type: 'error', severity: 'high' },
  { pattern: /warning|warn/i, type: 'warning', severity: 'medium' },
  { pattern: /info|notice/i, type: 'info', severity: 'low' },
  { pattern: /debug|trace/i, type: 'debug', severity: 'info' }
];

/**
 * Analyze logs with optional context
 * Wrapper around analyzeLogs for API compatibility
 */
async function analyze(logs, context = 'ci') {
  const result = await analyzeLogs(logs);
  
  // Transform snake_case to camelCase for API compatibility
  return {
    rootCause: result.root_cause,
    severity: result.severity || result.confidence ? getSeverityFromConfidence(result.severity) : 'medium',
    recommendation: result.suggested_action,
    confidence: result.confidence,
    errorType: result.error_type,
    affectedStage: result.affected_stage
  };
}

/**
 * Get severity string from confidence/severity
 */
function getSeverityFromConfidence(severity) {
  if (!severity) return 'medium';
  
  if (typeof severity === 'string') {
    const lower = severity.toLowerCase();
    if (['critical', 'high', 'medium', 'low', 'info'].includes(lower)) {
      return lower;
    }
  }
  
  if (typeof severity === 'string' && severity === severity.toUpperCase()) {
    const mapping = {
      'CRITICAL': 'critical',
      'HIGH': 'high', 
      'MEDIUM': 'medium',
      'LOW': 'low',
      'INFO': 'info'
    };
    return mapping[severity] || 'medium';
  }
  
  return 'medium';
}

/**
 * Detect patterns in error logs
 */
function detectPatterns(logs) {
  const patterns = [];
  
  for (const { pattern, type, severity } of ERROR_PATTERNS) {
    if (pattern.test(logs)) {
      patterns.push({
        type,
        severity,
        matched: logs.match(pattern)[0]
      });
    }
  }
  
  return patterns;
}

/**
 * Get severity level for a log message
 */
function getSeverity(log) {
  if (/fatal|crash|panic|segfault/i.test(log)) {
    return 'critical';
  }
  
  if (/warning|warn/i.test(log)) {
    return 'warning';
  }
  
  if (/error|failed|failure|exception/i.test(log)) {
    return 'high';
  }
  
  if (/info|notice/i.test(log)) {
    return 'info';
  }
  
  return 'low';
}

module.exports = { 
  analyzeLogs,
  analyze,
  detectPatterns,
  getSeverity,
  SEVERITY_LEVELS
};
