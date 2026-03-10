/**
 * Application Constants
 * Centralized constants for the application
 */

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// Error Codes
const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  NOT_FOUND: "NOT_FOUND",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  CONFLICT: "CONFLICT",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  EXTERNAL_API_ERROR: "EXTERNAL_API_ERROR",
};

// User Roles
const ROLES = {
  ADMIN: "admin",
  USER: "user",
  VIEWER: "viewer",
};

// Pipeline Status
const PIPELINE_STATUS = {
  PENDING: "pending",
  RUNNING: "running",
  SUCCESS: "success",
  FAILED: "failed",
  CANCELLED: "cancelled",
};

// Action Levels
const ACTION_LEVELS = {
  INFO_ONLY: "INFO_ONLY",
  SUGGEST_ONLY: "SUGGEST_ONLY",
  AUTO_SAFE: "AUTO_SAFE",
  AUTO_RESTRICTED: "AUTO_RESTRICTED",
};

// Analysis Sources
const SOURCES = {
  MANUAL: "manual",
  CI: "ci",
  WEBHOOK: "webhook",
};

// Event Types
const EVENT_TYPES = {
  // GitHub events
  GITHUB_WORKFLOW_RUN: "workflow_run",
  GITHUB_WORKFLOW_JOB: "workflow_job",
  // GitLab events
  GITLAB_PIPELINE: "pipeline",
  // Generic events
  GENERIC_EVENT: "generic",
};

// Cache Keys
const CACHE_KEYS = {
  ANALYSIS: "analysis:",
  HISTORY: "history:",
  METRICS: "metrics:",
  HEALTH: "health:",
};

// Time Intervals (in milliseconds)
const TIME_INTERVALS = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
};

module.exports = {
  HTTP_STATUS,
  ERROR_CODES,
  ROLES,
  PIPELINE_STATUS,
  ACTION_LEVELS,
  SOURCES,
  EVENT_TYPES,
  CACHE_KEYS,
  TIME_INTERVALS,
};
