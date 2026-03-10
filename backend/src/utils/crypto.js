/**
 * Crypto Utility
 * Password hashing & encryption functions
 */

const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const SALT_ROUNDS = 10;

/**
 * Hash a password using bcrypt
 * @param {string} password - Plaintext password
 * @returns {Promise<string>} Hashed password
 */
async function hashPassword(password) {
  try {
    return await bcrypt.hash(password, SALT_ROUNDS);
  } catch (error) {
    throw new Error(`Password hashing failed: ${error.message}`);
  }
}

/**
 * Verify a password against a hash
 * @param {string} plaintextPassword - Password to verify
 * @param {string} hash - Hash to compare against
 * @returns {Promise<boolean>} True if match
 */
async function verifyPassword(plaintextPassword, hash) {
  try {
    return await bcrypt.compare(plaintextPassword, hash);
  } catch (error) {
    throw new Error(`Password verification failed: ${error.message}`);
  }
}

/**
 * Generate a random token
 * @param {number} length - Token length
 * @returns {string} Random token
 */
function generateToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Generate a secure secret
 * @returns {string} Secure secret
 */
function generateSecret() {
  return crypto.randomBytes(KEY_LENGTH).toString('hex');
}

/**
 * Encrypt sensitive data (AES-256-GCM)
 * @param {string} data - Data to encrypt
 * @param {string} key - Encryption key
 * @returns {string} Encrypted data
 */
function encrypt(data, key) {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(key, 'hex'), iv);
    
    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return JSON.stringify({
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      data: encrypted
    });
  } catch (error) {
    throw new Error(`Encryption failed: ${error.message}`);
  }
}

/**
 * Decrypt sensitive data
 * @param {string} encryptedData - Combined IV + authTag + encrypted
 * @param {string} key - Encryption key
 * @returns {object} Decrypted data
 */
function decrypt(encryptedData, key) {
  try {
    const parsed = JSON.parse(encryptedData);
    const iv = Buffer.from(parsed.iv, 'hex');
    const authTag = Buffer.from(parsed.authTag, 'hex');
    const encrypted = parsed.data;
    
    const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(key, 'hex'), iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8') + decipher.final();
    return JSON.parse(decrypted);
  } catch (error) {
    throw new Error(`Decryption failed: ${error.message}`);
  }
}

/**
 * Hash a string with SHA-256
 * @param {string} data - Data to hash
 * @returns {string} Hashed data
 */
function sha256Hash(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Generate a random verification code
 * @param {number} length - Code length
 * @returns {string} Verification code
 */
function generateVerificationCode(length = 6) {
  return crypto.randomInt(0, Math.pow(10, length)).toString().padStart(length, '0');
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateToken,
  generateSecret,
  encrypt,
  decrypt,
  sha256Hash,
  generateVerificationCode
};
