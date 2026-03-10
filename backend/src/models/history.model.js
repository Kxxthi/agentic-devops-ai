/**
 * History Model
 * MongoDB schema for tracking history records
 */

const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['pipeline', 'deployment', 'analysis', 'automation', 'ci', 'alert', 'action'],
    index: true
  },
  action: {
    type: String,
    required: true,
    index: true
  },
  status: {
    type: String,
    required: true,
    enum: ['success', 'failure', 'pending', 'running', 'cancelled', 'skipped'],
    default: 'pending',
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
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
    enum: ['pipeline', 'deployment', 'automation', 'session', 'webhook', 'repository'],
    index: true
  },
  duration: {
    type: Number, // in milliseconds
    default: 0
  },
  error: {
    message: String,
    code: String,
    stack: String
  },
  labels: {
    type: Map,
    of: String
  }
}, {
  timestamps: true,
  versionKey: false
});

// Compound indexes for common queries
historySchema.index({ organizationId: 1, createdAt: -1 });
historySchema.index({ resourceId: 1, createdAt: -1 });
historySchema.index({ organizationId: 1, type: 1, status: 1 });

// Static method to get recent records
historySchema.statics.getRecent = async function(organizationId, options = {}) {
  const { limit = 20, type } = options;
  
  const query = { organizationId };
  if (type) query.type = type;
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name email')
    .lean();
};

// Static method to get status counts
historySchema.statics.getStatusCounts = async function(organizationId, startDate, endDate) {
  const match = { organizationId };
  
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

const History = mongoose.model('History', historySchema);

module.exports = History;
