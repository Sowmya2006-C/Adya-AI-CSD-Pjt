const mongoose = require('mongoose');

const ChallengeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a challenge title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a challenge description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    enum: ['energy', 'water', 'waste', 'transportation', 'food', 'other']
  },
  points: {
    type: Number,
    required: [true, 'Please provide points value'],
    min: [1, 'Points must be at least 1']
  },
  difficulty: {
    type: String,
    required: [true, 'Please provide difficulty level'],
    enum: ['easy', 'medium', 'hard']
  },
  startDate: {
    type: Date,
    required: [true, 'Please provide a start date']
  },
  endDate: {
    type: Date,
    required: [true, 'Please provide an end date']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  verificationMethod: {
    type: String,
    required: [true, 'Please provide a verification method'],
    enum: ['photo', 'text', 'both']
  },
  impactMetric: {
    type: String,
    required: false,
    trim: true
  },
  impactValue: {
    type: Number,
    required: false
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  completions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create a virtual for completion percentage
ChallengeSchema.virtual('completionPercentage').get(function() {
  if (this.participants.length === 0) return 0;
  return (this.completions.length / this.participants.length) * 100;
});

// Create a virtual for days remaining
ChallengeSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const end = new Date(this.endDate);
  const diffTime = Math.abs(end - now);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Set up virtuals in toJSON
ChallengeSchema.set('toJSON', { virtuals: true });
ChallengeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Challenge', ChallengeSchema);