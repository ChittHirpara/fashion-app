const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const FREE_DELIVERY_THRESHOLD_PAISE = 300000; // ₹3,000 in paise
const STANDARD_DELIVERY_FEE_PAISE = 49000; // ₹490 in paise
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

/**
 * Generate unique order number (e.g. RW-20261117-4821)
 */
const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `RW-${dateStr}-${randomSuffix}`;
};

/**
 * @desc    Create new order from bag items
 * @route   POST /api/orders
 * @access  Private
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'razorpay', items: directItems } = req.body;

    // Validate shipping address
    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'Shipping address is required' });
    }
    const { fullName, phoneNumber, addressLine, city, state, postalCode, country = 'India' } = shippingAddress;

    if (!fullName || typeof fullName !== 'string' || fullName.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Recipient full name is required' });
    }
    if (!phoneNumber || !PHONE_REGEX.test(phoneNumber.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian phone number starting with 6, 7, 8, or 9',
      });
    }
    if (!addressLine || typeof addressLine !== 'string' || addressLine.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Delivery address line is required' });
    }
    if (!city || typeof city !== 'string' || city.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'City is required' });
    }
    if (!state || typeof state !== 'string' || state.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'State is required' });
    }
    if (!postalCode || !PINCODE_REGEX.test(postalCode.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 6-digit Indian postal PIN code',
      });
    }

    // Determine items: either from user's Cart or explicit items
    let rawItems = [];
    if (Array.isArray(directItems) && directItems.length > 0) {
      rawItems = directItems;
    } else {
      const userCart = await Cart.findOne({ user: req.user._id });
      if (!userCart || !userCart.items || userCart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Your shopping bag is empty. Please add garments before checking out.',
        });
      }
      rawItems = userCart.items;
    }

    // Revalidate each product and variant against live database
    const orderItems = [];
    let subtotalPaise = 0;

    for (const rawItem of rawItems) {
      const prodId = rawItem.product?._id || rawItem.product?.id || rawItem.product;
      if (!prodId || !mongoose.Types.ObjectId.isValid(prodId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid product identifier found in order items',
        });
      }

      const product = await Product.findOne({ _id: prodId, isActive: true });
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `A garment in your bag is no longer available in the atelier collection.`,
        });
      }

      const chosenSize = (rawItem.size || product.sizes[0] || 'Standard').trim();
      const chosenColor = (rawItem.color || product.colors[0]?.name || 'Standard').trim();
      const qty = parseInt(rawItem.quantity, 10);

      if (isNaN(qty) || qty < 1) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item quantity specified',
        });
      }

      // Find matching variant
      let variant = null;
      if (Array.isArray(product.variants) && product.variants.length > 0) {
        variant = product.variants.find(
          (v) =>
            (rawItem.sku && v.sku === rawItem.sku) ||
            (v.color.toLowerCase() === chosenColor.toLowerCase() &&
              v.size.toUpperCase() === chosenSize.toUpperCase())
        );
      }

      const liveStock = variant ? variant.stock : product.stock;
      if (liveStock <= 0) {
        return res.status(400).json({
          success: false,
          message: `"${product.name}" in ${chosenColor} / size ${chosenSize} is currently out of stock.`,
        });
      }

      if (qty > liveStock) {
        return res.status(400).json({
          success: false,
          message: `Cannot place order for ${qty} units of "${product.name}". Only ${liveStock} pieces remain in stock.`,
        });
      }

      const unitPricePaise = variant ? variant.price : product.price;
      const lineTotalPaise = unitPricePaise * qty;
      subtotalPaise += lineTotalPaise;

      orderItems.push({
        product: product._id,
        productName: product.name,
        productImage:
          (variant && variant.images && variant.images[0]) ||
          product.imageUrl ||
          '',
        sku: variant ? variant.sku : `SKU-${product._id}-${chosenSize}`,
        size: chosenSize,
        color: chosenColor,
        quantity: qty,
        unitPrice: unitPricePaise,
        totalPrice: lineTotalPaise,
      });
    }

    const isDeliveryFree = subtotalPaise >= FREE_DELIVERY_THRESHOLD_PAISE || subtotalPaise === 0;
    const deliveryFeePaise = isDeliveryFree ? 0 : STANDARD_DELIVERY_FEE_PAISE;
    const discountPaise = 0;
    const totalAmountPaise = subtotalPaise + deliveryFeePaise - discountPaise;

    let orderNumber = generateOrderNumber();
    // Ensure uniqueness
    let exists = await Order.findOne({ orderNumber });
    while (exists) {
      orderNumber = generateOrderNumber();
      exists = await Order.findOne({ orderNumber });
    }

    const newOrder = await Order.create({
      user: req.user._id,
      orderNumber,
      items: orderItems,
      shippingAddress: {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim() || 'India',
      },
      subtotal: subtotalPaise,
      deliveryFee: deliveryFeePaise,
      discount: discountPaise,
      totalAmount: totalAmountPaise,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'placed',
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully and awaiting payment',
      order: newOrder,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's order history
 * @route   GET /api/orders
 * @access  Private
 */
exports.getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific order details
 * @route   GET /api/orders/:id
 * @access  Private
 */
exports.getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid order identifier format' });
    }

    const order = await Order.findById(id).lean();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Security: Only order owner can access
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order',
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel an order
 * @route   POST /api/orders/:id/cancel
 * @access  Private
 */
exports.cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason = 'Cancelled by customer' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid order identifier format' });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Security: Only owner can cancel
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this order',
      });
    }

    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This order is already cancelled',
      });
    }

    // Can only cancel if placed or confirmed (not yet shipped or delivered)
    if (!['placed', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in "${order.orderStatus}" status. Please contact atelier support.`,
      });
    }

    // If payment was completed, restore inventory stock
    if (order.paymentStatus === 'paid') {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
          if (Array.isArray(product.variants) && product.variants.length > 0) {
            const variant = product.variants.find((v) => v.sku === item.sku);
            if (variant) {
              variant.stock += item.quantity;
            }
          }
          product.stock = (product.stock || 0) + item.quantity;
          await product.save();
        }
      }
      order.paymentStatus = 'refunded';
    }

    order.orderStatus = 'cancelled';
    order.cancelledAt = new Date();
    order.cancellationReason = reason.trim();

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      order,
    });
  } catch (error) {
    next(error);
  }
};
