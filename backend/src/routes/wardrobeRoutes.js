const express = require('express');
const router = express.Router();

const {
  analyzeImage,
  createClothingItem,
  getWardrobeItems,
  getClothingItemById,
  updateClothingItem,
  deleteClothingItem,
  toggleFavorite,
  recordWear,
} = require('../controllers/wardrobeController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Analyze clothing image with Gemini AI
router.post('/analyze', protect, upload.single('image'), analyzeImage);

// Wardrobe collection endpoints
router.route('/')
  .post(protect, upload.single('image'), createClothingItem)
  .get(protect, getWardrobeItems);

// Single clothing item endpoints
router.route('/:id')
  .get(protect, getClothingItemById)
  .put(protect, upload.single('image'), updateClothingItem)
  .delete(protect, deleteClothingItem);

// Quick action endpoints
router.patch('/:id/favorite', protect, toggleFavorite);
router.patch('/:id/wear', protect, recordWear);

module.exports = router;
