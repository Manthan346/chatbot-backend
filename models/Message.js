const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'quick-reply', 'resource', 'emergency', 'self-care'],
    default: 'text'
  },
  metadata: {
    sentiment: {
      score: {
        type: Number,
        min: -1,
        max: 1
      },
      magnitude: {
        type: Number,
        min: 0,
        max: 1
      },
      label: {
        type: String,
        enum: ['very-negative', 'negative', 'neutral', 'positive', 'very-positive']
      }
    },
    aiResponse: {
      model: String,
      confidence: {
        type: Number,
        min: 0,
        max: 1
      },
      responseTime: Number, // in milliseconds
      intent: String,
      entities: [{
        entity: String,
        value: String,
        confidence: Number
      }]
    },
    crisisDetection: {
      riskLevel: {
        type: String,
        enum: ['none', 'low', 'medium', 'high', 'critical']
      },
      indicators: [String],
      interventionTriggered: {
        type: Boolean,
        default: false
      }
    }
  },
  quickReplies: [{
    text: {
      type: String,
      required: true,
      maxlength: [100, 'Quick reply text cannot exceed 100 characters']
    },
    action: {
      type: String,
      enum: ['continue', 'self-care', 'emergency', 'resources', 'end']
    }
  }],
  attachments: [{
    type: {
      type: String,
      enum: ['link', 'resource', 'exercise', 'contact']
    },
    title: String,
    url: String,
    description: String
  }],
  isRead: {
    type: Boolean,
    default: false
  },
  isStarred: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    content: String,
    editedAt: {
      type: Date,
      default: Date.now
    },
    reason: String
  }]
}, {
  timestamps: true
});

// Indexes for efficient querying
messageSchema.index({ conversationId: 1, createdAt: 1 });
messageSchema.index({ userId: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });
messageSchema.index({ 'metadata.crisisDetection.riskLevel': 1 });

// Virtual for formatted timestamp
messageSchema.virtual('timeFormatted').get(function() {
  return this.createdAt.toLocaleString();
});

// Method to mark as read
messageSchema.methods.markAsRead = function() {
  this.isRead = true;
  return this.save();
};

// Method to add crisis detection data
messageSchema.methods.addCrisisDetection = function(riskLevel, indicators) {
  this.metadata.crisisDetection = {
    riskLevel,
    indicators,
    interventionTriggered: riskLevel === 'critical' || riskLevel === 'high'
  };
  return this.save();
};

// Method to add sentiment analysis
messageSchema.methods.addSentimentAnalysis = function(score, magnitude, label) {
  this.metadata.sentiment = {
    score,
    magnitude,
    label
  };
  return this.save();
};

// Static method to get conversation history
messageSchema.statics.getConversationHistory = function(conversationId, limit = 50) {
  return this.find({ conversationId })
    .sort({ createdAt: 1 })
    .limit(limit)
    .populate('userId', 'username firstName lastName')
    .lean();
};

// Static method to get crisis messages
messageSchema.statics.getCrisisMessages = function(userId, days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.find({
    userId,
    'metadata.crisisDetection.riskLevel': { $in: ['high', 'critical'] },
    createdAt: { $gte: startDate }
  })
  .sort({ createdAt: -1 })
  .populate('conversationId', 'title status');
};

module.exports = mongoose.model('Message', messageSchema);
