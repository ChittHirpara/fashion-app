const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
} = require('../controllers/cartController');

// All cart routes require authentication
router.use(protect);

router.route('/')
  .get(getCart)
  .delete(clearCart);

router.post('/items', addToCart);
router.post('/merge', mergeCart);

router.route('/items/:itemId')
  .patch(updateCartItem)
  .delete(removeCartItem);

module.exports = router;
