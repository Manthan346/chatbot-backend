const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'New Conversation',
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  status: {
    type: String,
    enum: ['active', 'ended', 'crisis', 'escalated'],
    default: 'active'
  },
  sessionData: {
    startTime: {
      type: Date,
      default: Date.now
    },
    endTime: Date,
    duration: {
      type: Number, // in minutes
      default: 0
    },
    messageCount: {
      type: Number,
      default: 0
    }
  },
  mentalHealthContext: {
    detectedMood: {
      type: String,
      enum: ['positive', 'neutral', 'negative', 'crisis']
    },
    concerns: [{
      type: String,
      enum: ['anxiety', 'depression', 'stress', 'sleep', 'relationships', 'work', 'family', 'crisis', 'other']
    }],
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'crisis'],
      default: 'low'
    },
    interventionsUsed: [{
      type: String,
      enum: ['breathing', 'grounding', 'cognitive-restructuring', 'mindfulness', 'self-care', 'emergency-resources']
    }]
  },
  aiAnalysis: {
    sentimentScores: [{
      timestamp: Date,
      score: Number, // -1 to 1
      magnitude: Number // 0 to 1
    }],
    keyTopics: [String],
    riskIndicators: [{
      indicator: String,
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical']
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient querying
conversationSchema.index({ userId: 1, createdAt: -1 });
conversationSchema.index({ status: 1 });
conversationSchema.index({ 'mentalHealthContext.riskLevel': 1 });

// Virtual for conversation duration in a readable format
conversationSchema.virtual('durationFormatted').get(function() {
  if (this.sessionData.duration < 60) {
    return `${this.sessionData.duration} minutes`;
  }
  const hours = Math.floor(this.sessionData.duration / 60);
  const minutes = this.sessionData.duration % 60;
  return `${hours}h ${minutes}m`;
});

// Method to end conversation
conversationSchema.methods.endConversation = function() {
  this.status = 'ended';
  this.sessionData.endTime = new Date();
  this.sessionData.duration = Math.round((this.sessionData.endTime - this.sessionData.startTime) / (1000 * 60));
  return this.save();
};

// Method to escalate conversation
conversationSchema.methods.escalateConversation = function(reason) {
  this.status = 'escalated';
  this.mentalHealthContext.riskLevel = 'crisis';
  this.aiAnalysis.riskIndicators.push({
    indicator: reason,
    severity: 'critical',
    timestamp: new Date()
  });
  return this.save();
};

// Method to update mood and risk level
conversationSchema.methods.updateMentalHealthContext = function(mood, concerns, riskLevel) {
  this.mentalHealthContext.detectedMood = mood;
  if (concerns && Array.isArray(concerns)) {
    this.mentalHealthContext.concerns = [...new Set([...this.mentalHealthContext.concerns, ...concerns])];
  }
  if (riskLevel) {
    this.mentalHealthContext.riskLevel = riskLevel;
  }
  return this.save();
};

module.exports = mongoose.model('Conversation', conversationSchema);
