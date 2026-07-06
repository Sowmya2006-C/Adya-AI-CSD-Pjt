const Submission = require('../models/Submission');
const Challenge = require('../models/Challenge');
const { validationResult } = require('express-validator');

// @desc    Get all submissions
// @route   GET /api/submissions
// @access  Private/Admin
exports.getSubmissions = async (req, res, next) => {
  try {
    let query;

    // For regular users, only show their submissions
    if (req.user.role !== 'admin') {
      query = Submission.find({ user: req.user.id });
    } else {
      query = Submission.find();
    }

    // Add filtering
    if (req.query.status) {
      query = query.find({ status: req.query.status });
    }

    if (req.query.challenge) {
      query = query.find({ challenge: req.query.challenge });
    }

    // Add sorting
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
    const total = await Submission.countDocuments(query);

    query = query.skip(startIndex).limit(limit);

    // Populate references
    query = query.populate({
      path: 'user',
      select: 'name email'
    }).populate({
      path: 'challenge',
      select: 'title category points'
    }).populate({
      path: 'reviewedBy',
      select: 'name email'
    });

    // Execute query
    const submissions = await query;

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
      count: submissions.length,
      pagination,
      data: submissions
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single submission
// @route   GET /api/submissions/:id
// @access  Private
exports.getSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate({
        path: 'user',
        select: 'name email'
      })
      .populate({
        path: 'challenge',
        select: 'title category points'
      })
      .populate({
        path: 'reviewedBy',
        select: 'name email'
      });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: `No submission found with id ${req.params.id}`
      });
    }

    // Make sure user is submission owner or admin
    if (
      submission.user._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this submission'
      });
    }

    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new submission
// @route   POST /api/submissions
// @access  Private
exports.createSubmission = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Add user to req.body
    req.body.user = req.user.id;

    // Check if challenge exists
    const challenge = await Challenge.findById(req.body.challenge);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: `No challenge found with id ${req.body.challenge}`
      });
    }

    // Check if user has already submitted for this challenge
    const existingSubmission = await Submission.findOne({
      user: req.user.id,
      challenge: req.body.challenge
    });

    if (existingSubmission) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted for this challenge'
      });
    }

    // Create submission
    const submission = await Submission.create(req.body);

    res.status(201).json({
      success: true,
      data: submission
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update submission
// @route   PUT /api/submissions/:id
// @access  Private
exports.updateSubmission = async (req, res, next) => {
  try {
    let submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: `No submission found with id ${req.params.id}`
      });
    }

    // Make sure user is submission owner
    if (submission.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this submission'
      });
    }

    // Only allow updates if submission is pending
    if (submission.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update submission that has been reviewed'
      });
    }

    submission = await Submission.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Review submission (approve/reject)
// @route   PUT /api/submissions/:id/review
// @access  Private/Admin
exports.reviewSubmission = async (req, res, next) => {
  try {
    const { status, feedback } = req.body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid status (approved or rejected)'
      });
    }

    let submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: `No submission found with id ${req.params.id}`
      });
    }

    // Update submission
    submission.status = status;
    submission.feedback = feedback || '';
    submission.reviewedBy = req.user.id;
    submission.reviewedAt = Date.now();

    await submission.save();

    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete submission
// @route   DELETE /api/submissions/:id
// @access  Private
exports.deleteSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: `No submission found with id ${req.params.id}`
      });
    }

    // Make sure user is submission owner or admin
    if (
      submission.user.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this submission'
      });
    }

    // Only allow deletion if submission is pending
    if (submission.status !== 'pending' && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete submission that has been reviewed'
      });
    }

    await submission.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};