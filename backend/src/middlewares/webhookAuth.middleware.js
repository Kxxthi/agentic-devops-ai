/**
 * Webhook Authentication Middleware
 * Validates webhook signatures for secure integrations
 */

const crypto = require('crypto');
const config = require('../config');

/**
 * Validate GitHub webhook signature
 */
function validateGitHubWebhook(req, res, next) {
  const signature = req.headers['x-hub-signature-256'];
  const event = req.headers['x-github-event'];

  if (!signature) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'MISSING_SIGNATURE',
        message: 'Webhook signature is required'
      }
    });
  }

  const payload = JSON.stringify(req.body);
  const secret = config.webhook?.githubSecret || process.env.GITHUB_WEBHOOK_SECRET;

  if (!secret) {
    console.warn('GitHub webhook secret not configured');
    return next();
  }

  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');

  const isValid = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(digest)
  );

  if (!isValid) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_SIGNATURE',
        message: 'Webhook signature verification failed'
      }
    });
  }

  // Store event type for later use
  req.webhookEvent = event;
  next();
}

/**
 * Validate GitLab webhook token
 */
function validateGitLabWebhook(req, res, next) {
  const token = req.headers['x-gitlab-token'];
  const secret = config.webhook?.gitlabSecret || process.env.GITLAB_WEBHOOK_SECRET;

  if (!secret) {
    console.warn('GitLab webhook secret not configured');
    return next();
  }

  if (!token || token !== secret) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'GitLab webhook token verification failed'
      }
    });
  }

  next();
}

/**
 * Validate generic webhook signature
 */
function validateGenericWebhook(req, res, next) {
  const signature = req.headers['x-webhook-signature'];
  const timestamp = req.headers['x-webhook-timestamp'];
  const secret = config.webhook?.genericSecret || process.env.WEBHOOK_GENERIC_SECRET;

  if (!secret) {
    console.warn('Generic webhook secret not configured');
    return next();
  }

  if (!signature || !timestamp) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'MISSING_HEADERS',
        message: 'Webhook signature and timestamp are required'
      }
    });
  }

  // Check if timestamp is too old (5 minutes)
  const currentTime = Math.floor(Date.now() / 1000);
  if (Math.abs(currentTime - parseInt(timestamp)) > 300) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'TIMESTAMP_EXPIRED',
        message: 'Webhook timestamp is too old'
      }
    });
  }

  const payload = JSON.stringify(req.body) + timestamp;
  const hmac = crypto.createHmac('sha256', secret);
  const expectedSignature = hmac.update(payload).digest('hex');

  const isValid = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );

  if (!isValid) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_SIGNATURE',
        message: 'Webhook signature verification failed'
      }
    });
  }

  next();
}

/**
 * Generate webhook signature
 */
function generateSignature(payload, secret) {
  const hmac = crypto.createHmac('sha256', secret);
  return hmac.update(payload).digest('hex');
}

/**
 * Generate timestamped signature
 */
function generateTimestampedSignature(payload, secret) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const payloadWithTimestamp = payload + timestamp;
  const hmac = crypto.createHmac('sha256', secret);
  const signature = hmac.update(payloadWithTimestamp).digest('hex');
  
  return {
    signature,
    timestamp
  };
}

module.exports = {
  validateGitHubWebhook,
  validateGitLabWebhook,
  validateGenericWebhook,
  generateSignature,
  generateTimestampedSignature
};
