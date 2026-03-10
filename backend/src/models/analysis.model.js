/**
 * Analysis Model
 * MongoDB schema for storing analysis results
 */

const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['log_analysis', 'performance', 'security', 'code_quality', 'infrastructure', 'cost', 'compliance'],
    index: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'running', 'completed', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resourceId: {
    type: String,
    index: true
  },
  resourceType: {
    type: String,
    enum: ['pipeline', 'deployment', 'repository', 'cluster', 'service'],
    index: true
  },
  // Analysis configuration
  config: {
    sources: [{
      type: {
        type: String,
        enum: ['logs', 'metrics', 'traces', 'events', 'repository']
      },
      provider: String,
      config: mongoose.Schema.Types.Mixed
    }],
    timeRange: {
      start: Date,
      end: Date
    },
    filters: mongoose.Schema.Types.Mixed,
    aiModel: String,
    includeContext: {
      type: Boolean,
      default: true
    }
  },
  // Analysis results
  results: {
    summary: String,
    findings: [{
      severity: {
        type: String,
        enum: ['critical', 'high', 'medium', 'low', 'info'],
        required: true
      },
      category: String,
      title: String,
      description: String,
      location: {
        file: String,
        line: Number,
        column: Number
      },
      recommendation: String,
      relatedMetrics: mongoose.Schema.Types.Mixed,
      confidence: Number,
      evidence: [String],
      remediation: {
        effort: String,
        cost: String,
        steps: [String]
      }
    }],
    metrics: mongoose.Schema.Types.Mixed,
    insights: [String],
    charts: mongoose.Schema.Types.Mixed,
    rawData: mongoose.Schema.Types.Mixed
  },
  // Error information
  error: {
    message: String,
    code: String,
    stack: String,
    details: mongoose.Schema.Types.Mixed
  },
  // Timing information
  timing: {
    queuedAt: Date,
    startedAt: Date,
    completedAt: Date,
    duration: Number // in milliseconds
  },
  // AI-related information
  ai: {
    model: String,
    provider: String,
    prompt: String,
    responseTokens: Number,
    totalTokens: Number,
    cost: Number
  },
  // Recommendations
  recommendations: [{
    priority: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low']
    },
    category: String,
    title: String,
    description: String,
    action: String,
    estimatedImpact: {
      performance: Number,
      cost: Number,
      reliability: Number
    }
  }],
  // Tags and labels
  tags: [String],
  labels: {
    type: Map,
    of: String
  },
  // Sharing
  sharedWith: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    }
  }],
  // Version tracking
  version: {
    type: Number,
    default: 1
  },
  previousVersionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Analysis'
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes
analysisSchema.index({ organizationId: 1, createdAt: -1 });
analysisSchema.index({ organizationId: 1, type: 1, status: 1 });
analysisSchema.index({ resourceId: 1, type: 1 });
analysisSchema.index({ 'findings.severity': 1 });

// Virtual for getting elapsed time
analysisSchema.virtual('elapsedTime').get(function() {
  if (this.timing.startedAt) {
    const end = this.timing.completedAt || new Date();
    return end - this.timing.startedAt;
  }
  return null;
});

// Method to mark analysis as started
analysisSchema.methods.start = async function() {
  this.status = 'running';
  this.timing.startedAt = new Date();
  await this.save();
};

// Method to mark analysis as completed
analysisSchema.methods.complete = async function(results) {
  this.status = 'completed';
  this.timing.completedAt = new Date();
  this.timing.duration = this.timing.completedAt - this.timing.startedAt;
  this.results = results;
  await this.save();
};

// Method to mark analysis as failed
analysisSchema.methods.fail = async function(error) {
  this.status = 'failed';
  this.timing.completedAt = new Date();
  if (this.timing.startedAt) {
    this.timing.duration = this.timing.completedAt - this.timing.startedAt;
  }
  this.error = {
    message: error.message,
    code: error.code,
    stack: error.stack,
    details: error.details
  };
  await this.save();
};

// Method to add finding
analysisSchema.methods.addFinding = async function(finding) {
  this.results = this.results || {};
  this.results.findings = this.results.findings || [];
  this.results.findings.push(finding);
  await this.save();
};

// Static method to get analyses by severity
analysisSchema.statics.getFindingsBySeverity = async function(organizationId, severity) {
  return this.find({
    organizationId,
    status: 'completed',
    'findings.severity': severity
  }).sort({ createdAt: -1 });
};

// Static method to get recent analyses
analysisSchema.statics.getRecent = async function(organizationId, options = {}) {
  const { limit = 20, type, status } = options;
  
  const query = { organizationId };
  if (type) query.type = type;
  if (status) query.status = status;
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .lean();
};

const Analysis = mongoose.model('Analysis', analysisSchema);

module.exports = Analysis;
