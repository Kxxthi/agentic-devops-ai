/**
 * Cache Service
 * Redis-based caching for high availability
 */

const Redis = require('ioredis');
const config = require('../config');

class CacheService {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.initializeClient();
  }

  initializeClient() {
    if (config.external.redisUrl) {
      this.client = new Redis(config.external.redisUrl, {
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3,
        enableReadyCheck: true,
        lazyConnect: true
      });

      this.client.on('connect', () => {
        console.log('🔄 Redis connected');
        this.isReady = true;
      });

      this.client.on('error', (err) => {
        console.error('Redis error:', err.message);
        this.isReady = false;
      });

      this.client.on('ready', () => {
        this.isReady = true;
      });

      this.client.connect().catch(err => {
        console.error('Failed to connect to Redis:', err.message);
      });
    } else {
      console.warn('Redis URL not configured, using in-memory fallback');
    }
  }

  /**
   * Get value from cache
   */
  async get(key) {
    if (!this.client || !this.isReady) {
      return null;
    }

    try {
      const value = await this.client.get(key);
      if (value) {
        return JSON.parse(value);
      }
      return null;
    } catch (error) {
      console.error('Cache get error:', error.message);
      return null;
    }
  }

  /**
   * Set value in cache
   */
  async set(key, value, ttlSeconds = 3600) {
    if (!this.client || !this.isReady) {
      return false;
    }

    try {
      await this.client.setex(key, ttlSeconds, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Cache set error:', error.message);
      return false;
    }
  }

  /**
   * Delete key from cache
   */
  async del(key) {
    if (!this.client || !this.isReady) {
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error.message);
      return false;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key) {
    if (!this.client || !this.isReady) {
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error.message);
      return false;
    }
  }

  /**
   * Get multiple keys
   */
  async mget(keys) {
    if (!this.client || !this.isReady) {
      return keys.map(() => null);
    }

    try {
      const values = await this.client.mget(keys);
      return values.map(v => v ? JSON.parse(v) : null);
    } catch (error) {
      console.error('Cache mget error:', error.message);
      return keys.map(() => null);
    }
  }

  /**
   * Set multiple keys
   */
  async mset(keyValuePairs, ttlSeconds = 3600) {
    if (!this.client || !this.isReady) {
      return false;
    }

    try {
      const pipeline = this.client.pipeline();
      for (const [key, value] of Object.entries(keyValuePairs)) {
        pipeline.setex(key, ttlSeconds, JSON.stringify(value));
      }
      await pipeline.exec();
      return true;
    } catch (error) {
      console.error('Cache mset error:', error.message);
      return false;
    }
  }

  /**
   * Increment value
   */
  async incr(key) {
    if (!this.client || !this.isReady) {
      return null;
    }

    try {
      return await this.client.incr(key);
    } catch (error) {
      console.error('Cache incr error:', error.message);
      return null;
    }
  }

  /**
   * Set with expiration
   */
  async setex(key, seconds, value) {
    return this.set(key, value, seconds);
  }

  /**
   * Get TTL for key
   */
  async ttl(key) {
    if (!this.client || !this.isReady) {
      return -2;
    }

    try {
      return await this.client.ttl(key);
    } catch (error) {
      console.error('Cache ttl error:', error.message);
      return -2;
    }
  }

  /**
   * Get all keys matching pattern
   */
  async keys(pattern) {
    if (!this.client || !this.isReady) {
      return [];
    }

    try {
      return await this.client.keys(pattern);
    } catch (error) {
      console.error('Cache keys error:', error.message);
      return [];
    }
  }

  /**
   * Flush all keys
   */
  async flush() {
    if (!this.client || !this.isReady) {
      return false;
    }

    try {
      await this.client.flushdb();
      return true;
    } catch (error) {
      console.error('Cache flush error:', error.message);
      return false;
    }
  }

  /**
   * Publish message to channel
   */
  async publish(channel, message) {
    if (!this.client || !this.isReady) {
      return false;
    }

    try {
      await this.client.publish(channel, JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Cache publish error:', error.message);
      return false;
    }
  }

  /**
   * Subscribe to channel
   */
  subscribe(channel, callback) {
    if (!this.client || !this.isReady) {
      return;
    }

    const subscriber = this.client.duplicate();
    subscriber.subscribe(channel);
    subscriber.on('message', (ch, message) => {
      if (ch === channel) {
        callback(JSON.parse(message));
      }
    });
  }

  /**
   * Get cache statistics
   */
  async getStats() {
    if (!this.client || !this.isReady) {
      return { status: 'unavailable' };
    }

    try {
      const info = await this.client.info('stats');
      const memory = await this.client.info('memory');
      
      return {
        status: 'connected',
        uptime: await this.client.info('server').then(i => i.match(/uptime_in_days:(\d+)/)?.[1] || 0),
        connectedClients: await this.client.info('clients').then(i => i.match(/connected_clients:(\d+)/)?.[1] || 0),
        usedMemory: await this.client.info('memory').then(i => i.match(/used_memory_human:(\S+)/)?.[1] || '0')
      };
    } catch (error) {
      console.error('Failed to get cache stats:', error.message);
      return { status: 'error', error: error.message };
    }
  }

  /**
   * Close connection
   */
  async close() {
    if (this.client) {
      await this.client.quit();
      this.isReady = false;
    }
  }
}

module.exports = new CacheService();
