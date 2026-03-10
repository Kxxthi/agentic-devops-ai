/**
 * Secret Rotation Utility
 * Provides automated secret rotation for API keys and tokens
 */

const crypto = require('crypto');
const config = require('../config');

// In-memory secret store (in production, use a secure vault)
const secretStore = new Map();

class SecretRotation {
  constructor() {
    this.rotationSchedule = new Map();
    this.notificationCallbacks = [];
  }

  /**
   * Generate a new secret
   */
  generateSecret(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Hash a secret for storage
   */
  hashSecret(secret) {
    return crypto.createHash('sha256').update(secret).digest('hex');
  }

  /**
   * Store a secret with metadata
   */
  storeSecret(name, secret, metadata = {}) {
    const hashedSecret = this.hashSecret(secret);
    const secretEntry = {
      id: crypto.randomUUID(),
      name,
      hashedSecret,
      version: 1,
      createdAt: new Date(),
      rotatedAt: new Date(),
      expiresAt: metadata.expiresAt || this.calculateExpiry(metadata.ttl),
      metadata: metadata,
      rotationEnabled: metadata.autoRotate || false,
      rotationPeriod: metadata.rotationPeriodDays || 30
    };

    secretStore.set(name, secretEntry);
    
    // Schedule rotation if enabled
    if (secretEntry.rotationEnabled) {
      this.scheduleRotation(name);
    }

    console.log(`🔐 Secret stored: ${name} (v${secretEntry.version})`);
    return secretEntry;
  }

  /**
   * Calculate expiry date
   */
  calculateExpiry(ttlDays) {
    if (!ttlDays) return null;
    const date = new Date();
    date.setDate(date.getDate() + ttlDays);
    return date;
  }

  /**
   * Rotate a secret
   */
  rotateSecret(name, newSecret = null) {
    const existing = secretStore.get(name);
    if (!existing) {
      throw new Error(`Secret not found: ${name}`);
    }

    const secret = newSecret || this.generateSecret();
    const hashedSecret = this.hashSecret(secret);

    const rotated = {
      ...existing,
      id: crypto.randomUUID(),
      hashedSecret,
      version: existing.version + 1,
      rotatedAt: new Date(),
      expiresAt: this.calculateExpiry(existing.metadata.ttl),
      previousHash: existing.hashedSecret // Keep for rollback
    };

    secretStore.set(name, rotated);
    
    // Reschedule rotation
    if (rotated.rotationEnabled) {
      this.scheduleRotation(name);
    }

    console.log(`🔄 Secret rotated: ${name} (v${rotated.version})`);
    
    // Notify callbacks
    this.notifyRotation(name, rotated);

    return {
      secret,
      version: rotated.version,
      rotatedAt: rotated.rotatedAt
    };
  }

  /**
   * Get secret metadata (not the secret itself)
   */
  getSecretMetadata(name) {
    const secret = secretStore.get(name);
    if (!secret) return null;

    return {
      name: secret.name,
      version: secret.version,
      createdAt: secret.createdAt,
      rotatedAt: secret.rotatedAt,
      expiresAt: secret.expiresAt,
      rotationEnabled: secret.rotationEnabled,
      rotationPeriod: secret.rotationPeriod,
      metadata: secret.metadata
    };
  }

  /**
   * Validate a secret
   */
  validateSecret(name, secret) {
    const stored = secretStore.get(name);
    if (!stored) return { valid: false, reason: 'Secret not found' };

    const hashedInput = this.hashSecret(secret);
    
    if (stored.hashedSecret === hashedInput) {
      return { valid: true, version: stored.version };
    }

    // Check previous version for grace period
    if (stored.previousHash && stored.previousHash === hashedInput) {
      return { 
        valid: true, 
        version: stored.version - 1,
        warning: 'Using previous version, consider updating'
      };
    }

    return { valid: false, reason: 'Invalid secret' };
  }

  /**
   * Schedule automatic rotation
   */
  scheduleRotation(name) {
    const secret = secretStore.get(name);
    if (!secret || !secret.rotationEnabled) return;

    // Clear existing schedule
    if (this.rotationSchedule.has(name)) {
      clearTimeout(this.rotationSchedule.get(name));
    }

    const msUntilRotation = secret.rotationPeriod * 24 * 60 * 60 * 1000;
    
    const timeout = setTimeout(() => {
      try {
        this.rotateSecret(name);
        console.log(`⏰ Auto-rotated secret: ${name}`);
      } catch (error) {
        console.error(`❌ Failed to auto-rotate secret ${name}:`, error.message);
      }
    }, msUntilRotation);

    this.rotationSchedule.set(name, timeout);
    console.log(`📅 Rotation scheduled for ${name}: ${secret.rotationPeriod} days`);
  }

  /**
   * Revoke a secret
   */
  revokeSecret(name) {
    const secret = secretStore.get(name);
    if (!secret) return false;

    // Clear rotation schedule
    if (this.rotationSchedule.has(name)) {
      clearTimeout(this.rotationSchedule.get(name));
      this.rotationSchedule.delete(name);
    }

    secretStore.delete(name);
    console.log(`❌ Secret revoked: ${name}`);
    return true;
  }

  /**
   * Rollback to previous version
   */
  rollbackSecret(name) {
    const secret = secretStore.get(name);
    if (!secret || !secret.previousHash) {
      throw new Error('Cannot rollback: no previous version available');
    }

    const rolledBack = {
      ...secret,
      hashedSecret: secret.previousHash,
      version: secret.version - 1,
      rotatedAt: new Date(),
      previousHash: null
    };

    secretStore.set(name, rolledBack);
    console.log(`↩️ Secret rolled back: ${name} (v${rolledBack.version})`);
    
    return {
      version: rolledBack.version,
      rolledBackAt: rolledBack.rotatedAt
    };
  }

  /**
   * Get all secrets (metadata only)
   */
  listSecrets() {
    return Array.from(secretStore.values()).map(s => ({
      name: s.name,
      version: s.version,
      createdAt: s.createdAt,
      rotatedAt: s.rotatedAt,
      expiresAt: s.expiresAt,
      rotationEnabled: s.rotationEnabled,
      rotationPeriod: s.rotationPeriod
    }));
  }

  /**
   * Get secrets needing rotation
   */
  getSecretsNeedingRotation() {
    const now = new Date();
    return Array.from(secretStore.values())
      .filter(s => s.expiresAt && s.expiresAt < now)
      .map(s => ({
        name: s.name,
        version: s.version,
        expiredAt: s.expiresAt
      }));
  }

  /**
   * Register rotation notification callback
   */
  onRotation(callback) {
    this.notificationCallbacks.push(callback);
  }

  /**
   * Notify callbacks of rotation
   */
  notifyRotation(name, secret) {
    for (const callback of this.notificationCallbacks) {
      try {
        callback(name, secret);
      } catch (error) {
        console.error('Rotation callback error:', error.message);
      }
    }
  }

  /**
   * Cleanup on shutdown
   */
  cleanup() {
    for (const timeout of this.rotationSchedule.values()) {
      clearTimeout(timeout);
    }
    this.rotationSchedule.clear();
    secretStore.clear();
  }
}

// Encryption at rest utility
class EncryptionAtRest {
  /**
   * Encrypt data
   */
  static encrypt(plaintext, key = null) {
    const encryptionKey = key || config.security?.encryptionKey || process.env.ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error('Encryption key not configured');
    }

    const iv = crypto.randomBytes(16);
    const keyBuffer = crypto.createHash('sha256').update(encryptionKey).digest();
    const cipher = crypto.createCipheriv('aes-256-cbc', keyBuffer, iv);

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return {
      iv: iv.toString('hex'),
      data: encrypted,
      algorithm: 'aes-256-cbc'
    };
  }

  /**
   * Decrypt data
   */
  static decrypt(encryptedData, key = null) {
    const encryptionKey = key || config.security?.encryptionKey || process.env.ENCRYPTION_KEY;
    if (!encryptionKey) {
      throw new Error('Encryption key not configured');
    }

    const iv = Buffer.from(encryptedData.iv, 'hex');
    const keyBuffer = crypto.createHash('sha256').update(encryptionKey).digest();
    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBuffer, iv);

    let decrypted = decipher.update(encryptedData.data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Encrypt object
   */
  static encryptObject(obj, key) {
    const json = JSON.stringify(obj);
    return this.encrypt(json, key);
  }

  /**
   * Decrypt object
   */
  static decryptObject(encryptedObj, key) {
    const json = this.decrypt(encryptedObj, key);
    return JSON.parse(json);
  }

  /**
   * Generate encryption key
   */
  static generateKey() {
    return crypto.randomBytes(32).toString('hex');
  }
}

// Export
module.exports = {
  SecretRotation: new SecretRotation(),
  EncryptionAtRest
};
