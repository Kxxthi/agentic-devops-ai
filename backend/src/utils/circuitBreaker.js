/**
 * Circuit Breaker Utility
 * Provides fault tolerance for external service calls
 */

const config = require("../config");

class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || config.circuitBreaker.failureThreshold;
    this.resetTimeoutMs = options.resetTimeoutMs || config.circuitBreaker.resetTimeoutMs;
    this.name = options.name || "default";

    this.state = "CLOSED"; // CLOSED, OPEN, HALF_OPEN
    this.failures = 0;
    this.lastFailureTime = null;
    this.nextAttempt = null;

    this.onStateChange = options.onStateChange || null;
    this.onSuccess = options.onSuccess || null;
    this.onFailure = options.onFailure || null;
  }

  async execute(fn) {
    if (this.state === "OPEN") {
      if (Date.now() >= this.nextAttempt) {
        this.transitionTo("HALF_OPEN");
      } else {
        throw new Error(`Circuit breaker ${this.name} is OPEN`);
      }
    }

    try {
      const result = await fn();
      this.onSuccessCallback();
      return result;
    } catch (error) {
      this.onFailureCallback(error);
      throw error;
    }
  }

  onSuccessCallback() {
    this.failures = 0;
    if (this.state === "HALF_OPEN") {
      this.transitionTo("CLOSED");
    }
    if (this.onSuccess) {
      this.onSuccess();
    }
  }

  onFailureCallback(error) {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.state === "HALF_OPEN") {
      this.transitionTo("OPEN");
    } else if (this.failures >= this.failureThreshold) {
      this.transitionTo("OPEN");
    }

    if (this.onFailure) {
      this.onFailure(error);
    }
  }

  transitionTo(state) {
    const previousState = this.state;
    this.state = state;

    if (state === "OPEN") {
      this.nextAttempt = Date.now() + this.resetTimeoutMs;
    }

    if (this.onStateChange) {
      this.onStateChange(previousState, state);
    }
  }

  getState() {
    return {
      state: this.state,
      failures: this.failures,
      lastFailureTime: this.lastFailureTime,
      nextAttempt: this.nextAttempt,
    };
  }

  reset() {
    this.state = "CLOSED";
    this.failures = 0;
    this.lastFailureTime = null;
    this.nextAttempt = null;
  }
}

// Circuit breaker registry
const circuitBreakers = new Map();

function getCircuitBreaker(name, options) {
  if (!circuitBreakers.has(name)) {
    circuitBreakers.set(name, new CircuitBreaker({ name, ...options }));
  }
  return circuitBreakers.get(name);
}

function resetAllCircuitBreakers() {
  circuitBreakers.forEach((cb) => cb.reset());
}

function getAllCircuitBreakerStates() {
  const states = {};
  circuitBreakers.forEach((cb, name) => {
    states[name] = cb.getState();
  });
  return states;
}

module.exports = {
  CircuitBreaker,
  getCircuitBreaker,
  resetAllCircuitBreakers,
  getAllCircuitBreakerStates,
};
