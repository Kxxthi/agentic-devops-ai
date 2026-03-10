/**
 * Retry Utility
 * Provides retry logic for failed operations with exponential backoff
 */

const config = require("../config");

async function retry(fn, options = {}) {
  const {
    maxAttempts = config.retry.maxAttempts,
    delayMs = config.retry.delayMs,
    backoffMultiplier = config.retry.backoffMultiplier,
    onRetry = null,
    retryCondition = null,
  } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (retryCondition && !retryCondition(error)) {
        throw error;
      }

      if (attempt === maxAttempts) {
        break;
      }

      const delay = delayMs * Math.pow(backoffMultiplier, attempt - 1);

      if (onRetry) {
        onRetry(attempt, maxAttempts, delay, error);
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

function retryable(options = {}) {
  return function (target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args) {
      return retry(() => originalMethod.apply(this, args), options);
    };

    return descriptor;
  };
}

module.exports = {
  retry,
  retryable,
};
