const express = require('express');
const {
  getRewards,
  getReward,
  createReward,
  updateReward,
  deleteReward,
  redeemReward,
  getMyRewards
} = require('../controllers/rewards');
const { protect, authorize } = require('../middleware/auth');
const { check } = require('express-validator');

const router = express.Router();

// Reward validation
const rewardValidation = [
  check('title', 'Title is required').not().isEmpty(),
  check('description', 'Description is required').not().isEmpty(),
  check('pointsCost', 'Points cost must be a positive number').isInt({ min: 1 }),
  check('quantity', 'Quantity must be a non-negative number').isInt({ min: 0 })
];

// Public routes
router.get('/', getRewards);
router.get('/:id', getReward);

// Protected routes
router.use(protect);

router.post('/:id/redeem', redeemReward);
router.get('/myrewards', getMyRewards);

// Admin only routes
router.use(authorize('admin'));

router
  .route('/')
  .post(rewardValidation, createReward);

router
  .route('/:id')
  .put(updateReward)
  .delete(deleteReward);

module.exports = router;