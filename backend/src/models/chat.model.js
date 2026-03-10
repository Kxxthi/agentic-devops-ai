const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "assistant", "system"],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: {
    type: Object,
    default: {}
  }
});

const ChatSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    default: "New Conversation"
  },
  messages: [MessageSchema],
  context: {
    analysisId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Analysis"
    },
    errorType: String,
    rootCause: String,
    suggestedAction: String
  },
  preferences: {
    model: {
      type: String,
      default: "meta-llama/llama-3.1-8b-instruct"
    },
    temperature: {
      type: Number,
      default: 0.7
    },
    maxTokens: {
      type: Number,
      default: 500
    }
  },
  stats: {
    totalMessages: {
      type: Number,
      default: 0
    },
    totalTokens: {
      type: Number,
      default: 0
    },
    lastActivity: {
      type: Date,
      default: Date.now
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient querying
ChatSessionSchema.index({ updatedAt: -1 });
ChatSessionSchema.index({ "stats.lastActivity": -1 });

module.exports = mongoose.model("ChatSession", ChatSessionSchema);
