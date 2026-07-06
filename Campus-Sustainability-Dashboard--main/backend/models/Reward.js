const mongoose = require('mongoose');

const RewardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a reward title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a reward description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  pointsCost: {
    type: Number,
    required: [true, 'Please provide points cost'],
    min: [1, 'Points cost must be at least 1']
  },
  image: {
    type: String,
    required: false
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide quantity available'],
    min: [0, 'Quantity cannot be negative']
  },
  expiryDate: {
    type: Date,
    required: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sponsor: {
    type: String,
    required: false
  },
  redemptions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    redeemedAt: {
      type: Date,
      default: Date.now
    },
    code: {
      type: String,
      required: false
    },
    status: {
      type: String,
      enum: ['pending', 'fulfilled', 'expired'],
      default: 'pending'
    }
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

// Virtual for available quantity
RewardSchema.virtual('availableQuantity').get(function() {
  return this.quantity - this.redemptions.length;
});

// Set up virtuals in toJSON
RewardSchema.set('toJSON', { virtuals: true });
RewardSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Reward', RewardSchema);