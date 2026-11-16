const express = require('express');
const router = express.Router();
const {
  getCurrentWeather,
  getForecast,
  searchCities,
  getWeatherOutfitRecommendations,
  checkOutfitWeatherSuitability,
} = require('../controllers/weatherController');
const { protect } = require('../middleware/authMiddleware');

// Public weather endpoints (support optional lat/lon or city query)
router.get('/current', getCurrentWeather);
router.get('/forecast', getForecast);
router.get('/search', searchCities);

// Protected weather styling endpoints
router.post('/recommendations', protect, getWeatherOutfitRecommendations);
router.post('/suitability-check', protect, checkOutfitWeatherSuitability);

module.exports = router;
