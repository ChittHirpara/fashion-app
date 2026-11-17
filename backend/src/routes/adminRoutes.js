const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const {
  getDashboard,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getInventory,
  updateInventoryStock,
  getOrders,
  updateOrderStatus,
  getCustomers,
} = require('../controllers/adminController');

// All admin routes require valid session token AND admin role
router.use(protect, requireAdmin);

// Dashboard Overview
router.get('/dashboard', getDashboard);

// Product Management
router.route('/products')
  .get(getProducts)
  .post(createProduct);

router.route('/products/:id')
  .patch(updateProduct)
  .delete(deleteProduct);

// Variant & Inventory Management
router.get('/inventory', getInventory);
router.patch('/inventory/:variantId', updateInventoryStock);

// Order Management
router.get('/orders', getOrders);
router.patch('/orders/:id/status', updateOrderStatus);

// Customer Directory
router.get('/customers', getCustomers);

module.exports = router;
