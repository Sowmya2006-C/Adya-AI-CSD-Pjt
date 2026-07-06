const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  challenge: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Challenge',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  verificationText: {
    type: String,
    required: false,
    maxlength: [500, 'Verification text cannot be more than 500 characters']
  },
  verificationImage: {
    type: String,
    required: false
  },
  impactReported: {
    type: Number,
    required: false
  },
  feedback: {
    type: String,
    required: false
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  reviewedAt: {
    type: Date,
    required: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware to update user points and completed challenges when submission is approved
SubmissionSchema.pre('save', async function(next) {
  // Only run this if status is being modified to 'approved'
  if (this.isModified('status') && this.status === 'approved') {
    try {
      // Get the challenge to determine points
      const Challenge = this.model('Challenge');
      const User = this.model('User');
      
      const challenge = await Challenge.findById(this.challenge);
      if (!challenge) {
        return next(new Error('Challenge not found'));
      }
      
      // Update user points and add to completed challenges
      await User.findByIdAndUpdate(this.user, {
        $inc: { points: challenge.points },
        $addToSet: { completedChallenges: challenge._id }
      });
      
      // Add this submission to challenge completions
      await Challenge.findByIdAndUpdate(this.challenge, {
        $addToSet: { completions: this._id }
      });
    } catch (err) {
      return next(err);
    }
  }
  next();
});

module.exports = mongoose.model('Submission', SubmissionSchema);