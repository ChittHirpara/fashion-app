const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createOrder,
  getOrders,
  getOrderById,
  cancelOrder,
} = require('../controllers/orderController');

// All order routes require authentication
router.use(protect);

router.route('/')
  .get(getOrders)
  .post(createOrder);

router.route('/:id')
  .get(getOrderById);

router.post('/:id/cancel', cancelOrder);

module.exports = router;
