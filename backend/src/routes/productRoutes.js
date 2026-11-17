const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getRelatedProducts,
  getProductVariants,
  wardrobeMatchProduct,
  getCategories,
  searchProducts,
  getFeaturedProducts,
  getNewArrivals,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

// Static / specialized routes must precede param route :id
router.get('/categories', getCategories);
router.get('/search', searchProducts);
router.get('/featured', getFeaturedProducts);
router.get('/new-arrivals', getNewArrivals);

// Product sub-resource routes
router.get('/:id/related', getRelatedProducts);
router.get('/:id/variants', getProductVariants);
router.post('/:id/wardrobe-match', protect, wardrobeMatchProduct);

// General listing & detail routes
router.get('/', getProducts);
router.get('/:id', getProductById);

module.exports = router;
