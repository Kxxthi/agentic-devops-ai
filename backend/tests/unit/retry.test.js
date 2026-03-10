/**
 * Unit Tests for Retry Utility
 * Testing retry functionality
 */

const { retry, retryable } = require('../../src/utils/retry');

describe('Retry Utility', () => {
  describe('retry', () => {
    it('should retry failed operations', async () => {
      let attempts = 0;
      const fn = jest.fn(() => {
        attempts++;
        if (attempts < 3) {
          throw new Error('Failed');
        }
        return 'success';
      });

      const result = await retry(fn, { maxAttempts: 3, delayMs: 10 });
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should throw error after max attempts', async () => {
      const fn = jest.fn(() => {
        throw new Error('Always fails');
      });

      await expect(
        retry(fn, { maxAttempts: 3, delayMs: 10 })
      ).rejects.toThrow('Always fails');
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it('should respect retryCondition', async () => {
      let attempts = 0;
      const fn = jest.fn(() => {
        attempts++;
        const error = new Error('Retryable error');
        error.retryable = true;
        throw error;
      });

      const retryCondition = (error) => error.retryable === true;

      await expect(
        retry(fn, { maxAttempts: 3, delayMs: 10, retryCondition })
      ).rejects.toThrow();
    });

    it('should call onRetry callback', async () => {
      const onRetry = jest.fn();
      const fn = jest.fn(() => {
        throw new Error('Failed');
      });

      try {
        await retry(fn, { maxAttempts: 3, delayMs: 10, onRetry });
      } catch (e) {
        // Expected to throw
      }

      expect(onRetry).toHaveBeenCalledTimes(2);
    });

    it('should not retry successful operations', async () => {
      const fn = jest.fn().mockResolvedValue('success');

      const result = await retry(fn, { maxAttempts: 3, delayMs: 10 });
      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('retryable decorator', () => {
    it('should retry class methods', async () => {
      class TestClass {
        async failingMethod() {
          if (!this.attempts) this.attempts = 0;
          this.attempts++;
          if (this.attempts < 3) {
            throw new Error('Failed');
          }
          return 'success';
        }
      }

      // Manually apply retryable decorator logic
      const instance = new TestClass();
      const originalMethod = instance.failingMethod.bind(instance);
      const wrappedMethod = retryable({ maxAttempts: 3, delayMs: 10 })(
        TestClass.prototype,
        'failingMethod',
        Object.getOwnPropertyDescriptor(TestClass.prototype, 'failingMethod')
      );

      const result = await wrappedMethod.value();
      expect(result).toBe('success');
      expect(instance.attempts).toBe(3);
    });
  });
});
