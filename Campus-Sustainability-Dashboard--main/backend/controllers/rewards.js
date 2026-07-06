const Reward = require('../models/Reward');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Get all rewards
// @route   GET /api/rewards
// @access  Public
exports.getRewards = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Reward.find(JSON.parse(queryStr));

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Reward.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const rewards = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: rewards.length,
      pagination,
      data: rewards
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single reward
// @route   GET /api/rewards/:id
// @access  Public
exports.getReward = async (req, res, next) => {
  try {
    const reward = await Reward.findById(req.params.id);

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: `No reward found with id ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: reward
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new reward
// @route   POST /api/rewards
// @access  Private/Admin
exports.createReward = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Add user to req.body
    req.body.createdBy = req.user.id;

    const reward = await Reward.create(req.body);

    res.status(201).json({
      success: true,
      data: reward
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update reward
// @route   PUT /api/rewards/:id
// @access  Private/Admin
exports.updateReward = async (req, res, next) => {
  try {
    let reward = await Reward.findById(req.params.id);

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: `No reward found with id ${req.params.id}`
      });
    }

    reward = await Reward.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: reward
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete reward
// @route   DELETE /api/rewards/:id
// @access  Private/Admin
exports.deleteReward = async (req, res, next) => {
  try {
    const reward = await Reward.findById(req.params.id);

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: `No reward found with id ${req.params.id}`
      });
    }

    await reward.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Redeem a reward
// @route   POST /api/rewards/:id/redeem
// @access  Private
exports.redeemReward = async (req, res, next) => {
  try {
    const reward = await Reward.findById(req.params.id);

    if (!reward) {
      return res.status(404).json({
        success: false,
        message: `No reward found with id ${req.params.id}`
      });
    }

    // Check if reward is active
    if (!reward.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This reward is no longer active'
      });
    }

    // Check if reward has expired
    if (reward.expiryDate && new Date(reward.expiryDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'This reward has expired'
      });
    }

    // Check if reward is available
    if (reward.availableQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'This reward is out of stock'
      });
    }

    // Get user
    const user = await User.findById(req.user.id);

    // Check if user has enough points
    if (user.points < reward.pointsCost) {
      return res.status(400).json({
        success: false,
        message: 'You do not have enough points to redeem this reward'
      });
    }

    // Generate a random redemption code
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();

    // Add redemption to reward
    reward.redemptions.push({
      user: req.user.id,
      code,
      status: 'pending'
    });

    // Deduct points from user
    user.points -= reward.pointsCost;

    // Save both documents
    await Promise.all([reward.save(), user.save()]);

    res.status(200).json({
      success: true,
      data: {
        reward,
        redemptionCode: code,
        remainingPoints: user.points
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user's redeemed rewards
// @route   GET /api/rewards/myrewards
// @access  Private
exports.getMyRewards = async (req, res, next) => {
  try {
    const rewards = await Reward.find({
      'redemptions.user': req.user.id
    });

    // Format the response to only include relevant redemption info
    const formattedRewards = rewards.map(reward => {
      const userRedemptions = reward.redemptions.filter(
        redemption => redemption.user.toString() === req.user.id
      );

      return {
        _id: reward._id,
        title: reward.title,
        description: reward.description,
        pointsCost: reward.pointsCost,
        image: reward.image,
        sponsor: reward.sponsor,
        redemptions: userRedemptions
      };
    });

    res.status(200).json({
      success: true,
      count: formattedRewards.length,
      data: formattedRewards
    });
  } catch (err) {
    next(err);
  }
};