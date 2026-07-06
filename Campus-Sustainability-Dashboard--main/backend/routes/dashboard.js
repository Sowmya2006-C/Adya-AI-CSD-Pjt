const express = require('express');
const {
  getDashboardStats,
  getUserDashboard,
  getAdminDashboard
} = require('../controllers/dashboard');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply protection to all routes
router.use(protect);

// Routes for all authenticated users
router.get('/stats', getDashboardStats);
router.get('/user', getUserDashboard);

// Admin only routes
router.get('/admin', authorize('admin'), getAdminDashboard);

module.exports = router;