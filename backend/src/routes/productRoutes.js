const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getCategories,
  searchProducts,
  getFeaturedProducts,
  getNewArrivals,
} = require('../controllers/productController');

// Static / specialized routes must precede param route :id
router.get('/categories', getCategories);
router.get('/search', searchProducts);
router.get('/featured', getFeaturedProducts);
router.get('/new-arrivals', getNewArrivals);

// General listing & detail routes
router.get('/', getProducts);
router.get('/:id', getProductById);

module.exports = router;
