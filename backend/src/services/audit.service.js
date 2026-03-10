/**
 * Audit Service
 * Provides structured audit logging for compliance and security
 */

const mongoose = require('mongoose');
const config = require('../config');

// Audit Log Schema
const auditLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  action: {
    type: String,
    required: true,
    index: true
  },
  resource: {
    type: String,
    required: true,
    index: true
  },
  resourceId: {
    type: String,
    index: true
  },
  userId: {
    type: String,
    index: true
  },
  organizationId: {
    type: String,
    index: true
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  requestId: {
    type: String
  },
  method: {
    type: String
  },
  path: {
    type: String
  },
  statusCode: {
    type: Number
  },
  duration: {
    type: Number // milliseconds
  },
  requestBody: {
    type: mongoose.Schema.Types.Mixed
  },
  responseBody: {
    type: mongoose.Schema.Types.Mixed
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  error: {
    message: String,
    stack: String
  },
  severity: {
    type: String,
    enum: ['info', 'warning', 'error', 'critical'],
    default: 'info',
    index: true
  }
}, {
  timestamps: false,
  versionKey: false
});

// Indexes for common queries
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ organizationId: 1, timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

// Create model only if connected to MongoDB
let AuditLog;
const getAuditModel = () => {
  if (!AuditLog && mongoose.connection.readyState === 1) {
    AuditLog = mongoose.model('AuditLog', auditLogSchema);
  }
  return AuditLog;
};

class AuditService {
  constructor() {
    this.buffer = [];
    this.bufferSize = 100;
    this.flushInterval = 5000; // 5 seconds
    this.startFlushTimer();
  }

  /**
   * Start periodic flush timer
   */
  startFlushTimer() {
    setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  /**
   * Flush buffered logs to database
   */
  async flush() {
    if (this.buffer.length === 0) return;
    
    const logsToWrite = [...this.buffer];
    this.buffer = [];
    
    const AuditModel = getAuditModel();
    if (!AuditModel) {
      console.log('📝 Audit log buffered:', logsToWrite.length, 'entries');
      return;
    }

    try {
      await AuditModel.insertMany(logsToWrite, { ordered: false });
      console.log('✅ Audit logs written:', logsToWrite.length, 'entries');
    } catch (error) {
      console.error('❌ Failed to write audit logs:', error.message);
      // Re-add to buffer on failure
      this.buffer = [...logsToWrite, ...this.buffer];
    }
  }

  /**
   * Log an audit event
   */
  async log(event) {
    const auditEntry = {
      timestamp: new Date(),
      action: event.action,
      resource: event.resource,
      resourceId: event.resourceId,
      userId: event.userId,
      organizationId: event.organizationId,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      requestId: event.requestId,
      method: event.method,
      path: event.path,
      statusCode: event.statusCode,
      duration: event.duration,
      requestBody: this.sanitizeData(event.requestBody),
      responseBody: this.sanitizeData(event.responseBody),
      metadata: event.metadata,
      severity: event.severity || 'info'
    };

    // Add error info if present
    if (event.error) {
      auditEntry.error = {
        message: event.error.message,
        stack: config.server.nodeEnv === 'development' ? event.error.stack : undefined
      };
      auditEntry.severity = 'error';
    }

    this.buffer.push(auditEntry);
    
    // Flush immediately if buffer is full
    if (this.buffer.length >= this.bufferSize) {
      await this.flush();
    }

    // Also log to console for immediate visibility
    this.logToConsole(auditEntry);
  }

  /**
   * Log to console with colors
   */
  logToConsole(entry) {
    const severityColors = {
      info: '\x1b[36m',    // cyan
      warning: '\x1b[33m', // yellow
      error: '\x1b[31m',   // red
      critical: '\x1b[35m' // magenta
    };
    const reset = '\x1b[0m';
    const color = severityColors[entry.severity] || '\x1b[36m';
    
    console.log(`${color}[AUDIT ${entry.severity.toUpperCase()}]${reset}`, 
      entry.action, 
      entry.resource, 
      entry.resourceId ? `- ${entry.resourceId}` : '',
      `- User: ${entry.userId || 'anonymous'}`,
      `- Org: ${entry.organizationId || 'N/A'}`
    );
  }

  /**
   * Sanitize sensitive data
   */
  sanitizeData(data) {
    if (!data) return undefined;
    
    const sensitiveFields = [
      'password', 'token', 'apiKey', 'secret', 'accessToken', 
      'refreshToken', 'authorization', 'creditCard', 'ssn'
    ];
    
    const sanitized = JSON.parse(JSON.stringify(data));
    
    const sanitizeObject = (obj) => {
      if (typeof obj !== 'object' || obj === null) return obj;
      
      for (const key of Object.keys(obj)) {
        const lowerKey = key.toLowerCase();
        if (sensitiveFields.some(field => lowerKey.includes(field.toLowerCase()))) {
          obj[key] = '[REDACTED]';
        } else if (typeof obj[key] === 'object') {
          sanitizeObject(obj[key]);
        }
      }
      return obj;
    };
    
    return sanitizeObject(sanitized);
  }

  /**
   * Log HTTP request
   */
  async logRequest(req, res, duration, error = null) {
    await this.log({
      action: `${req.method} ${req.route?.path || req.path}`,
      resource: 'http_request',
      resourceId: req.requestId,
      userId: req.user?.id || req.headers['x-user-id'],
      organizationId: req.headers['x-organization-id'],
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'],
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration,
      requestBody: req.body,
      error
    });
  }

  /**
   * Log authentication event
   */
  async logAuth(userId, organizationId, action, success, ipAddress, metadata = {}) {
    await this.log({
      action: `auth_${action}`,
      resource: 'authentication',
      resourceId: userId,
      userId,
      organizationId,
      ipAddress,
      severity: success ? 'info' : 'warning',
      metadata: {
        ...metadata,
        success
      }
    });
  }

  /**
   * Log data access
   */
  async logDataAccess(userId, organizationId, resource, resourceId, action) {
    await this.log({
      action: `data_${action}`,
      resource,
      resourceId,
      userId,
      organizationId,
      severity: 'info'
    });
  }

  /**
   * Log security event
   */
  async logSecurity(event) {
    await this.log({
      ...event,
      severity: 'warning',
      action: `security_${event.action}`
    });
  }

  /**
   * Log critical event
   */
  async logCritical(event) {
    await this.log({
      ...event,
      severity: 'critical'
    });
  }

  /**
   * Query audit logs
   */
  async query(filters = {}, options = {}) {
    const AuditModel = getAuditModel();
    if (!AuditModel) {
      console.warn('Audit model not available');
      return { logs: [], total: 0 };
    }

    const { 
      startDate, 
      endDate, 
      userId, 
      organizationId, 
      action, 
      resource,
      severity 
    } = filters;

    const { limit = 50, offset = 0, sort = { timestamp: -1 } } = options;

    const query = {};
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    if (userId) query.userId = userId;
    if (organizationId) query.organizationId = organizationId;
    if (action) query.action = { $regex: action, $options: 'i' };
    if (resource) query.resource = resource;
    if (severity) query.severity = severity;

    try {
      const [logs, total] = await Promise.all([
        AuditModel.find(query)
          .sort(sort)
          .skip(offset)
          .limit(limit)
          .lean(),
        AuditModel.countDocuments(query)
      ]);

      return { logs, total, limit, offset };
    } catch (error) {
      console.error('Audit query error:', error.message);
      return { logs: [], total: 0, error: error.message };
    }
  }

  /**
   * Get audit statistics
   */
  async getStats(organizationId, startDate, endDate) {
    const AuditModel = getAuditModel();
    if (!AuditModel) return null;

    const query = {};
    
    if (organizationId) query.organizationId = organizationId;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    try {
      const stats = await AuditModel.aggregate([
        { $match: query },
        {
          $group: {
            _id: {
              action: '$action',
              severity: '$severity'
            },
            count: { $sum: 1 }
          }
        },
        {
          $group: {
            _id: '$_id.severity',
            actions: {
              $push: {
                action: '$_id.action',
                count: '$count'
              }
            },
            total: { $sum: '$count' }
          }
        }
      ]);

      return stats;
    } catch (error) {
      console.error('Audit stats error:', error.message);
      return null;
    }
  }

  /**
   * Export audit logs
   */
  async export(filters = {}, format = 'json') {
    const { logs } = await this.query(filters, { limit: 10000 });
    
    if (format === 'csv') {
      return this.toCSV(logs);
    }
    
    return logs;
  }

  /**
   * Convert logs to CSV
   */
  toCSV(logs) {
    const headers = ['timestamp', 'action', 'resource', 'resourceId', 'userId', 'organizationId', 'ipAddress', 'severity'];
    const rows = logs.map(log => 
      headers.map(h => {
        const value = log[h];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value || '';
      }).join(',')
    );
    
    return [headers.join(','), ...rows].join('\n');
  }
}

// Export singleton instance
module.exports = new AuditService();
