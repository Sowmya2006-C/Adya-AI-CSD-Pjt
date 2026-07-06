const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Get user stats
    const userCount = await User.countDocuments();
    
    // Get challenge stats
    const challengeCount = await Challenge.countDocuments();
    const activeChallengeCounts = await Challenge.countDocuments({ isActive: true });
    
    // Get submission stats
    const submissionCount = await Submission.countDocuments();
    const approvedSubmissionCount = await Submission.countDocuments({ status: 'approved' });
    const pendingSubmissionCount = await Submission.countDocuments({ status: 'pending' });
    
    // Get category distribution
    const categoryDistribution = await Challenge.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Get total impact metrics
    const impactMetrics = await Submission.aggregate([
      {
        $match: { status: 'approved' }
      },
      {
        $lookup: {
          from: 'challenges',
          localField: 'challenge',
          foreignField: '_id',
          as: 'challengeData'
        }
      },
      {
        $unwind: '$challengeData'
      },
      {
        $group: {
          _id: '$challengeData.impactMetric',
          totalImpact: { $sum: '$impactReported' }
        }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        users: {
          total: userCount
        },
        challenges: {
          total: challengeCount,
          active: activeChallengeCounts,
          categoryDistribution
        },
        submissions: {
          total: submissionCount,
          approved: approvedSubmissionCount,
          pending: pendingSubmissionCount
        },
        impact: impactMetrics
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user dashboard
// @route   GET /api/dashboard/user
// @access  Private
exports.getUserDashboard = async (req, res, next) => {
  try {
    // Get user data
    const user = await User.findById(req.user.id)
      .select('name email points level badges completedChallenges');
    
    // Get user's active challenges
    const activeParticipations = await Challenge.find({
      participants: req.user.id,
      isActive: true,
      endDate: { $gte: new Date() }
    }).select('title description category points startDate endDate');
    
    // Get user's recent submissions
    const recentSubmissions = await Submission.find({ user: req.user.id })
      .sort('-createdAt')
      .limit(5)
      .populate({
        path: 'challenge',
        select: 'title category points'
      });
    
    // Get user's rank
    const userRank = await User.countDocuments({ points: { $gt: user.points } }) + 1;
    
    // Get next level threshold (simple calculation - can be adjusted)
    const nextLevelThreshold = user.level * 100;
    const pointsToNextLevel = Math.max(0, nextLevelThreshold - user.points);
    
    res.status(200).json({
      success: true,
      data: {
        user,
        stats: {
          rank: userRank,
          completedChallenges: user.completedChallenges.length,
          pointsToNextLevel,
          nextLevelThreshold
        },
        activeParticipations,
        recentSubmissions
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get admin dashboard
// @route   GET /api/dashboard/admin
// @access  Private/Admin
exports.getAdminDashboard = async (req, res, next) => {
  try {
    // Get recent users
    const recentUsers = await User.find()
      .sort('-createdAt')
      .limit(5)
      .select('name email role department points createdAt');
    
    // Get recent submissions that need review
    const pendingSubmissions = await Submission.find({ status: 'pending' })
      .sort('-createdAt')
      .limit(10)
      .populate({
        path: 'user',
        select: 'name email'
      })
      .populate({
        path: 'challenge',
        select: 'title category'
      });
    
    // Get user growth (last 7 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: lastWeek }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    // Get submission activity (last 7 days)
    const submissionActivity = await Submission.aggregate([
      {
        $match: {
          createdAt: { $gte: lastWeek }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        recentUsers,
        pendingSubmissions,
        userGrowth,
        submissionActivity
      }
    });
  } catch (err) {
    next(err);
  }
};