/**
 * Automation Model
 * MongoDB schema for automation rules and triggers
 */

const mongoose = require('mongoose');

const automationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  enabled: {
    type: Boolean,
    default: true,
    index: true
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  trigger: {
    type: {
      type: String,
      required: true,
      enum: [
        'pipeline_failure',
        'pipeline_success',
        'deployment_failure',
        'deployment_success',
        'schedule',
        'webhook',
        'manual',
        'metric_threshold',
        'new_issue',
        'commit_message'
      ]
    },
    config: {
      // Pipeline trigger config
      pipelineId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pipeline'
      },
      branch: String,
      events: [String],
      
      // Schedule trigger config
      cronExpression: String,
      timezone: {
        type: String,
        default: 'UTC'
      },
      
      // Webhook trigger config
      webhookPath: String,
      
      // Metric threshold config
      metricName: String,
      operator: {
        type: String,
        enum: ['gt', 'gte', 'lt', 'lte', 'eq', 'neq']
      },
      threshold: Number,
      duration: Number, // in minutes
      
      // Commit message config
      pattern: String,
      regex: Boolean
    }
  },
  conditions: {
    type: [{
      field: String,
      operator: {
        type: String,
        enum: ['equals', 'not_equals', 'contains', 'not_contains', 'regex', 'in', 'not_in']
      },
      value: mongoose.Schema.Types.Mixed
    }],
    default: []
  },
  actions: {
    type: [{
      type: {
        type: String,
        required: true,
        enum: [
          'send_notification',
          'trigger_pipeline',
          'create_issue',
          'update_status',
          'run_script',
          'call_webhook',
          'escalate',
          'tag_release',
          'rollback',
          'scale_deployment'
        ]
      },
      config: {
        // Notification config
        channels: [String],
        recipients: [String],
        template: String,
        message: String,
        
        // Pipeline trigger config
        pipelineId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Pipeline'
        },
        branch: String,
        parameters: mongoose.Schema.Types.Mixed,
        
        // Issue config
        title: String,
        description: String,
        labels: [String],
        assignees: [String],
        
        // Webhook config
        url: String,
        method: String,
        headers: mongoose.Schema.Types.Mixed,
        body: mongoose.Schema.Types.Mixed,
        
        // Script config
        script: String,
        
        // Rollback config
        deploymentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Deployment'
        },
        
        // Scale config
        replicas: Number,
        serviceName: String
      },
      order: Number
    }],
    validate: [val => val.length > 0, 'At least one action is required']
  },
  executionHistory: [{
    triggeredAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['success', 'failure', 'partial', 'skipped'],
      required: true
    },
    triggerData: mongoose.Schema.Types.Mixed,
    actionResults: [{
      actionType: String,
      success: Boolean,
      result: mongoose.Schema.Types.Mixed,
      error: String,
      duration: Number
    }],
    duration: Number,
    executedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  lastTriggeredAt: {
    type: Date
  },
  lastExecutionStatus: {
    type: String,
    enum: ['success', 'failure', 'partial']
  },
  executionCount: {
    type: Number,
    default: 0
  },
  cooldown: {
    type: Number, // in minutes
    default: 0
  },
  lastTriggered: {
    type: Date
  },
  tags: [String],
  priority: {
    type: Number,
    default: 0
  },
  notificationSettings: {
    onSuccess: {
      type: Boolean,
      default: false
    },
    onFailure: {
      type: Boolean,
      default: true
    },
    channels: [String]
  },
  // Stats for automation rule execution tracking
  stats: {
    totalExecutions: {
      type: Number,
      default: 0
    },
    successfulExecutions: {
      type: Number,
      default: 0
    },
    failedExecutions: {
      type: Number,
      default: 0
    },
    lastExecutedAt: {
      type: Date
    },
    lastSuccessfulAt: {
      type: Date
    },
    lastFailedAt: {
      type: Date
    },
    averageDuration: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes
automationSchema.index({ organizationId: 1, enabled: 1 });
automationSchema.index({ organizationId: 1, 'trigger.type': 1 });
automationSchema.index({ organizationId: 1, tags: 1 });

// Pre-save middleware to validate action config
automationSchema.pre('save', function(next) {
  // Validate trigger config based on trigger type
  if (this.trigger.type === 'schedule' && !this.trigger.config.cronExpression) {
    return next(new Error('Cron expression is required for schedule trigger'));
  }
  
  if (this.trigger.type === 'metric_threshold') {
    const { metricName, operator, threshold } = this.trigger.config;
    if (!metricName || !operator || threshold === undefined) {
      return next(new Error('Metric name, operator, and threshold are required for metric threshold trigger'));
    }
  }
  
  next();
});

// Method to check if automation can be triggered (cooldown)
automationSchema.methods.canTrigger = function() {
  if (!this.enabled) return false;
  
  if (this.cooldown > 0 && this.lastTriggered) {
    const cooldownMs = this.cooldown * 60 * 1000;
    const timeSinceLastTrigger = Date.now() - this.lastTriggered.getTime();
    if (timeSinceLastTrigger < cooldownMs) {
      return false;
    }
  }
  
  return true;
};

// Method to record execution
automationSchema.methods.recordExecution = async function(executionData) {
  this.executionHistory.push(executionData);
  this.lastTriggeredAt = new Date();
  this.lastExecutionStatus = executionData.status;
  this.executionCount += 1;
  this.lastTriggered = new Date();
  
  // Keep only last 100 executions
  if (this.executionHistory.length > 100) {
    this.executionHistory = this.executionHistory.slice(-100);
  }
  
  await this.save();
};

// Static method to find automations by trigger type
automationSchema.statics.findByTriggerType = function(organizationId, triggerType) {
  return this.find({
    organizationId,
    enabled: true,
    'trigger.type': triggerType
  });
};

const AutomationRule = mongoose.model('AutomationRule', automationSchema);

module.exports = AutomationRule;
