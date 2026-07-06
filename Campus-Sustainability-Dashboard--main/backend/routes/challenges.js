const express = require('express');
const {
  getChallenges,
  getChallenge,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  joinChallenge,
  leaveChallenge
} = require('../controllers/challenges');
const { protect, authorize } = require('../middleware/auth');
const { check } = require('express-validator');

const router = express.Router();

// Challenge validation
const challengeValidation = [
  check('title', 'Title is required').not().isEmpty(),
  check('description', 'Description is required').not().isEmpty(),
  check('category', 'Category is required').not().isEmpty(),
  check('points', 'Points must be a positive number').isInt({ min: 1 }),
  check('difficulty', 'Difficulty is required').not().isEmpty(),
  check('startDate', 'Start date is required').not().isEmpty(),
  check('endDate', 'End date is required').not().isEmpty(),
  check('verificationMethod', 'Verification method is required').not().isEmpty()
];

// Public routes
router.get('/', getChallenges);
router.get('/:id', getChallenge);

// Protected routes
router.use(protect);

router.put('/:id/join', joinChallenge);
router.put('/:id/leave', leaveChallenge);

// Admin only routes
router.use(authorize('admin'));

router
  .route('/')
  .post(challengeValidation, createChallenge);

router
  .route('/:id')
  .put(updateChallenge)
  .delete(deleteChallenge);

module.exports = router;