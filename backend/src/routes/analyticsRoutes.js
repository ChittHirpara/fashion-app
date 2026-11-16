const express = require('express');
const router = express.Router();
const {
  getAnalyticsOverview,
  getCategoryAnalytics,
  getMostWornClothing,
  getLeastWornClothing,
  getMonthlyActivity,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

// All analytics endpoints are user-protected
router.use(protect);

router.get('/overview', getAnalyticsOverview);
router.get('/categories', getCategoryAnalytics);
router.get('/most-worn', getMostWornClothing);
router.get('/least-worn', getLeastWornClothing);
router.get('/monthly-activity', getMonthlyActivity);

module.exports = router;
