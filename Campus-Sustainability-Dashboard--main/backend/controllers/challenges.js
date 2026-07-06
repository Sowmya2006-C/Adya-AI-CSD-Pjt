const Challenge = require('../models/Challenge');
const { validationResult } = require('express-validator');

// @desc    Get all challenges
// @route   GET /api/challenges
// @access  Public
exports.getChallenges = async (req, res, next) => {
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
    query = Challenge.find(JSON.parse(queryStr));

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
    const total = await Challenge.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const challenges = await query;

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
      count: challenges.length,
      pagination,
      data: challenges
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single challenge
// @route   GET /api/challenges/:id
// @access  Public
exports.getChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: `No challenge found with id ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: challenge
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new challenge
// @route   POST /api/challenges
// @access  Private/Admin
exports.createChallenge = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Add user to req.body
    req.body.createdBy = req.user.id;

    const challenge = await Challenge.create(req.body);

    res.status(201).json({
      success: true,
      data: challenge
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update challenge
// @route   PUT /api/challenges/:id
// @access  Private/Admin
exports.updateChallenge = async (req, res, next) => {
  try {
    let challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: `No challenge found with id ${req.params.id}`
      });
    }

    challenge = await Challenge.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: challenge
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete challenge
// @route   DELETE /api/challenges/:id
// @access  Private/Admin
exports.deleteChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: `No challenge found with id ${req.params.id}`
      });
    }

    await challenge.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Join a challenge
// @route   PUT /api/challenges/:id/join
// @access  Private
exports.joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: `No challenge found with id ${req.params.id}`
      });
    }

    // Check if user already joined
    if (challenge.participants.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You have already joined this challenge'
      });
    }

    // Add user to participants
    challenge.participants.push(req.user.id);
    await challenge.save();

    res.status(200).json({
      success: true,
      data: challenge
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Leave a challenge
// @route   PUT /api/challenges/:id/leave
// @access  Private
exports.leaveChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: `No challenge found with id ${req.params.id}`
      });
    }

    // Check if user has joined
    if (!challenge.participants.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You have not joined this challenge'
      });
    }

    // Remove user from participants
    challenge.participants = challenge.participants.filter(
      id => id.toString() !== req.user.id.toString()
    );
    await challenge.save();

    res.status(200).json({
      success: true,
      data: challenge
    });
  } catch (err) {
    next(err);
  }
};