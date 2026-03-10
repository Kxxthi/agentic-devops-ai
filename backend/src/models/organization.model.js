/**
 * Organization Model
 * Multi-tenant support for SaaS architecture
 */

const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 50
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  // Billing
  plan: {
    type: String,
    enum: ['free', 'starter', 'professional', 'enterprise'],
    default: 'free'
  },
  billingEmail: {
    type: String,
    trim: true
  },
  subscriptionId: {
    type: String
  },
  // Limits
  limits: {
    users: {
      type: Number,
      default: 5
    },
    projects: {
      type: Number,
      default: 3
    },
    pipelinesPerMonth: {
      type: Number,
      default: 100
    },
    storageMb: {
      type: Number,
      default: 500
    },
    apiCallsPerDay: {
      type: Number,
      default: 1000
    }
  },
  // Usage tracking
  usage: {
    users: {
      type: Number,
      default: 0
    },
    projects: {
      type: Number,
      default: 0
    },
    pipelinesThisMonth: {
      type: Number,
      default: 0
    },
    storageUsedMb: {
      type: Number,
      default: 0
    },
    apiCallsToday: {
      type: Number,
      default: 0
    },
    lastResetDate: {
      type: Date,
      default: Date.now
    }
  },
  // Settings
  settings: {
    timezone: {
      type: String,
      default: 'UTC'
    },
    dateFormat: {
      type: String,
      default: 'YYYY-MM-DD'
    },
    defaultRole: {
      type: String,
      enum: ['admin', 'developer', 'viewer'],
      default: 'developer'
    },
    notifications: {
      email: { type: Boolean, default: true },
      slack: { type: Boolean, default: false },
      webhook: { type: Boolean, default: false }
    },
    security: {
      requireMfa: { type: Boolean, default: false },
      ipWhitelist: { type: [String], default: [] },
      ssoEnabled: { type: Boolean, default: false }
    }
  },
  // Integrations
  integrations: {
    github: {
      enabled: { type: Boolean, default: false },
      token: { type: String },
      installations: { type: [String], default: [] }
    },
    gitlab: {
      enabled: { type: Boolean, default: false },
      token: { type: String },
      projects: { type: [String], default: [] }
    },
    slack: {
      enabled: { type: Boolean, default: false },
      webhookUrl: { type: String },
      channel: { type: String }
    },
    datadog: {
      enabled: { type: Boolean, default: false },
      apiKey: { type: String },
      serviceLevel: { type: String }
    }
  },
  // Branding
  branding: {
    logo: { type: String },
    primaryColor: {
      type: String,
      default: '#3B82F6'
    },
    accentColor: {
      type: String,
      default: '#10B981'
    }
  },
  // Status
  status: {
    type: String,
    enum: ['active', 'suspended', 'cancelled', 'trial'],
    default: 'active'
  },
  trialEndsAt: {
    type: Date
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  cancelledAt: {
    type: Date
  }
});

// Indexes
organizationSchema.index({ slug: 1 });
organizationSchema.index({ status: 1 });
organizationSchema.index({ billingEmail: 1 });

// Pre-save middleware
organizationSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Reset usage counters monthly
organizationSchema.methods.resetMonthlyUsage = function() {
  this.usage.pipelinesThisMonth = 0;
  this.usage.lastResetDate = new Date();
  return this.save();
};

// Check if feature is available
organizationSchema.methods.hasFeature = function(feature) {
  const featureMap = {
    'advanced-analytics': ['professional', 'enterprise'],
    'custom-branding': ['professional', 'enterprise'],
    'sso': ['enterprise'],
    'api-access': ['starter', 'professional', 'enterprise'],
    'webhooks': ['starter', 'professional', 'enterprise'],
    'ai-insights': ['professional', 'enterprise'],
    'unlimited-pipelines': ['enterprise']
  };
  
  const allowedPlans = featureMap[feature] || [];
  return allowedPlans.includes(this.plan);
};

// Check if under limit
organizationSchema.methods.isUnderLimit = function(limitType) {
  const limit = this.limits[limitType];
  const usage = this.usage[limitType];
  return usage < limit;
};

// Virtual for display
organizationSchema.virtual('displayName').get(function() {
  return this.name;
});

// JSON transform
organizationSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.integrations;
    delete ret.__v;
    return ret;
  }
});

// Enable pagination
organizationSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Organization', organizationSchema);
