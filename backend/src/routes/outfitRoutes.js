const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  generateOutfits,
  saveOutfit,
  getSavedOutfits,
  getOutfitById,
  toggleOutfitFavorite,
  deleteOutfit,
  markOutfitWorn,
} = require('../controllers/outfitController');
const { getWeatherOutfitRecommendations } = require('../controllers/weatherController');

const router = express.Router();

// All outfit endpoints are protected by JWT Bearer token
router.use(protect);

// Generate outfit recommendations from authentic wardrobe
router.post('/generate', generateOutfits);

// Weather-based outfit recommendations
router.post('/weather-recommendations', getWeatherOutfitRecommendations);

// Save and list outfits
router.post('/', saveOutfit);
router.get('/', getSavedOutfits);

// Outfit operations by ID
router.get('/:id', getOutfitById);
router.delete('/:id', deleteOutfit);

// Favorite toggle (support both POST and PATCH as requested)
router.post('/:id/favorite', toggleOutfitFavorite);
router.patch('/:id/favorite', toggleOutfitFavorite);

// Mark as worn today (+1 wearCount on all constituent garments)
router.post('/:id/wear', markOutfitWorn);

module.exports = router;
