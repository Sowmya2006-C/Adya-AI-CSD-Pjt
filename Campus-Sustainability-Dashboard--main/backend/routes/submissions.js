const express = require('express');
const {
  getSubmissions,
  getSubmission,
  createSubmission,
  updateSubmission,
  reviewSubmission,
  deleteSubmission
} = require('../controllers/submissions');
const { protect, authorize } = require('../middleware/auth');
const { check } = require('express-validator');

const router = express.Router();

// Submission validation
const submissionValidation = [
  check('challenge', 'Challenge ID is required').not().isEmpty(),
  check('challenge', 'Challenge ID must be a valid MongoDB ID').isMongoId()
];

// Apply protection to all routes
router.use(protect);

router
  .route('/')
  .get(getSubmissions)
  .post(submissionValidation, createSubmission);

router
  .route('/:id')
  .get(getSubmission)
  .put(updateSubmission)
  .delete(deleteSubmission);

// Admin only routes
router.put('/:id/review', authorize('admin'), reviewSubmission);

module.exports = router;