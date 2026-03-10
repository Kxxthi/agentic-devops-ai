 /**
 * Session Service
 * Redis-based session management for production scaling
 */

const Redis = require('ioredis');
const config = require('../config');

class SessionService {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.initializeClient();
  }

  /**
   * Initialize Redis client
   */
  initializeClient() {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      
      this.client = new Redis(redisUrl, {
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3,
        enableReadyCheck: true,
        lazyConnect: true
      });

      this.client.on('connect', () => {
        console.log('✅ Redis connected for sessions');
        this.isReady = true;
      });

      this.client.on('error', (err) => {
        console.error('❌ Redis error:', err.message);
        this.isReady = false;
      });

      this.client.on('ready', () => {
        this.isReady = true;
      });

      this.client.connect().catch(err => {
        console.warn('⚠️  Redis connection failed, using in-memory fallback');
      });
    } catch (error) {
      console.warn('⚠️  Redis not available, using in-memory fallback');
    }
  }

  /**
   * Generate session ID
   */
  generateSessionId() {
    const { v4: uuidv4 } = require('uuid');
    return `session:${uuidv4()}`;
  }

  /**
   * Create a new session
   */
  async createSession(userId, data = {}, ttl = 86400) {
    const sessionId = this.generateSessionId();
    const sessionKey = `session:${sessionId}`;
    
    const sessionData = {
      userId,
      ...data,
      createdAt: new Date().toISOString(),
      lastActivity: Date.now()
    };

    if (this.isReady && this.client) {
      await this.client.hset(sessionKey, sessionData);
      await this.client.expire(sessionKey, ttl);
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      this.inMemorySessions.set(sessionKey, {
        ...sessionData,
        expiresAt: Date.now() + (ttl * 1000)
      });
    }

    return {
      sessionId,
      userId,
      expiresIn: ttl
    };
  }

  /**
   * Get session by ID
   */
  async getSession(sessionId) {
    const sessionKey = `session:${sessionId}`;
    
    if (this.isReady && this.client) {
      const data = await this.client.hgetall(sessionKey);
      if (!data || Object.keys(data).length === 0) {
        return null;
      }
      
      const ttl = await this.client.ttl(sessionKey);
      if (ttl <= 0) {
        await this.deleteSession(sessionId);
        return null;
      }
      
      return {
        sessionId,
        ...data,
        ttl
      };
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      const session = this.inMemorySessions.get(sessionKey);
      
      if (!session) return null;
      
      if (session.expiresAt < Date.now()) {
        this.inMemorySessions.delete(sessionKey);
        return null;
      }
      
      return {
        sessionId,
        ...session
      };
    }
  }

  /**
   * Update session
   */
  async updateSession(sessionId, data) {
    const sessionKey = `session:${sessionId}`;
    
    if (this.isReady && this.client) {
      const exists = await this.client.exists(sessionKey);
      if (!exists) return false;
      
      await this.client.hset(sessionKey, {
        ...data,
        lastActivity: Date.now()
      });
      
      return true;
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      const session = this.inMemorySessions.get(sessionKey);
      
      if (!session) return false;
      
      this.inMemorySessions.set(sessionKey, {
        ...session,
        ...data,
        lastActivity: Date.now()
      });
      
      return true;
    }
  }

  /**
   * Delete session
   */
  async deleteSession(sessionId) {
    const sessionKey = `session:${sessionId}`;
    
    if (this.isReady && this.client) {
      const result = await this.client.del(sessionKey);
      return result > 0;
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      return this.inMemorySessions.delete(sessionKey);
    }
  }

  /**
   * Refresh session TTL
   */
  async refreshSession(sessionId, ttl = 86400) {
    const sessionKey = `session:${sessionId}`;
    
    if (this.isReady && this.client) {
      const exists = await this.client.exists(sessionKey);
      if (!exists) return false;
      
      await this.client.expire(sessionKey, ttl);
      return true;
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      const session = this.inMemorySessions.get(sessionKey);
      
      if (!session) return false;
      
      session.expiresAt = Date.now() + (ttl * 1000);
      return true;
    }
  }

  /**
   * Get all user sessions
   */
  async getUserSessions(userId) {
    if (this.isReady && this.client) {
      const pattern = 'session:*';
      const sessions = [];
      
      for await (const key of this.client.scanIterator({ MATCH: pattern, COUNT: 100 })) {
        const data = await this.client.hgetall(key);
        if (data && data.userId === userId) {
          const sessionId = key.replace('session:', '');
          const ttl = await this.client.ttl(key);
          sessions.push({
            sessionId,
            ...data,
            ttl
          });
        }
      }
      
      return sessions;
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      return Array.from(this.inMemorySessions.entries())
        .filter(([_, session]) => session.userId === userId && session.expiresAt > Date.now())
        .map(([key, session]) => ({
          sessionId: key.replace('session:', ''),
          ...session
        }));
    }
  }

  /**
   * Delete all user sessions
   */
  async deleteUserSessions(userId) {
    if (this.isReady && this.client) {
      const pattern = 'session:*';
      let deleted = 0;
      
      for await (const key of this.client.scanIterator({ MATCH: pattern, COUNT: 100 })) {
        const data = await this.client.hgetall(key);
        if (data && data.userId === userId) {
          await this.client.del(key);
          deleted++;
        }
      }
      
      return deleted;
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      let deleted = 0;
      
      for (const [key, session] of this.inMemorySessions.entries()) {
        if (session.userId === userId) {
          this.inMemorySessions.delete(key);
          deleted++;
        }
      }
      
      return deleted;
    }
  }

  /**
   * Get session count
   */
  async getSessionCount() {
    if (this.isReady && this.client) {
      const keys = await this.client.keys('session:*');
      return keys.length;
    } else {
      this.inMemorySessions = this.inMemorySessions || new Map();
      return this.inMemorySessions.size;
    }
  }

  /**
   * Check if Redis is available
   */
  isAvailable() {
    return this.isReady && this.client !== null;
  }

  /**
   * Cleanup on shutdown
   */
  async cleanup() {
    if (this.client) {
      await this.client.quit();
    }
    if (this.inMemorySessions) {
      this.inMemorySessions.clear();
    }
  }
}

// Export singleton
module.exports = new SessionService();
