const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

/**
 * Helper to reduce inventory for paid order items
 */
const deductInventoryForOrder = async (order) => {
  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      const variant = product.variants.find((v) => v.sku === item.sku);
      if (variant) {
        variant.stock = Math.max(0, (variant.stock || 0) - item.quantity);
      }
    }

    product.stock = Math.max(0, (product.stock || 0) - item.quantity);
    await product.save();
  }
};

/**
 * @desc    Create Razorpay / Test Payment Order
 * @route   POST /api/payments/create-order
 * @access  Private
 */
exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { orderId, paymentMethod = 'razorpay' } = req.body;

    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ success: false, message: 'Valid order identifier required' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }

    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Order is already paid' });
    }

    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
    const isConfigured = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

    let razorpayOrderId = order.razorpayOrderId;

    // If Razorpay credentials exist and payment method is razorpay, create official order
    if (isConfigured && paymentMethod === 'razorpay') {
      try {
        const authHeader = Buffer.from(
          `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
        ).toString('base64');

        const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${authHeader}`,
          },
          body: JSON.stringify({
            amount: order.totalAmount, // amount in paise
            currency: 'INR',
            receipt: order.orderNumber,
            notes: {
              orderId: order._id.toString(),
              orderNumber: order.orderNumber,
              userId: req.user._id.toString(),
            },
          }),
        });

        const rzpData = await rzpResponse.json();
        if (rzpData && rzpData.id) {
          razorpayOrderId = rzpData.id;
        } else {
          // Fallback to test order ID if sandbox API rejects credentials
          razorpayOrderId = `order_test_${order._id.toString().slice(-6)}_${Date.now()}`;
        }
      } catch (err) {
        console.warn('[Razorpay API] Error contacting Razorpay endpoint; falling back to test order ID:', err.message);
        razorpayOrderId = `order_test_${order._id.toString().slice(-6)}_${Date.now()}`;
      }
    } else {
      // Test / Demo order ID
      razorpayOrderId = `order_test_${order._id.toString().slice(-6)}_${Date.now()}`;
    }

    order.razorpayOrderId = razorpayOrderId;
    order.paymentMethod = paymentMethod;
    await order.save();

    res.status(200).json({
      success: true,
      orderId: order._id,
      orderNumber: order.orderNumber,
      razorpayOrderId,
      amount: order.totalAmount,
      amountInRupees: Math.round(order.totalAmount / 100),
      currency: 'INR',
      keyId,
      isDemo: paymentMethod === 'demo' || !isConfigured,
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify payment and finalize order
 * @route   POST /api/payments/verify
 * @access  Private
 */
exports.verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, isDemo = false } = req.body;

    if (!orderId && !razorpayOrderId) {
      return res.status(400).json({
        success: false,
        message: 'Order identifier or Razorpay Order ID is required for verification',
      });
    }

    const query = orderId && mongoose.Types.ObjectId.isValid(orderId)
      ? { _id: orderId }
      : { razorpayOrderId };

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this order' });
    }

    // IDEMPOTENCY: If already paid, return success without double-decrementing stock
    if (order.paymentStatus === 'paid') {
      return res.status(200).json({
        success: true,
        message: 'Payment has already been confirmed and processed',
        alreadyProcessed: true,
        order,
      });
    }

    // Verification logic
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (isDemo || order.paymentMethod === 'demo') {
      // Demo simulated payment verification
      order.razorpayPaymentId = razorpayPaymentId || `pay_demo_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      order.razorpaySignature = razorpaySignature || 'demo_verified_signature';
    } else if (secret && razorpaySignature && razorpayOrderId && razorpayPaymentId) {
      // HMAC SHA-256 signature verification
      const body = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        order.paymentStatus = 'failed';
        await order.save();
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed: Invalid HMAC SHA-256 signature',
        });
      }

      order.razorpayPaymentId = razorpayPaymentId;
      order.razorpaySignature = razorpaySignature;
    } else {
      // Test mode fallback
      order.razorpayPaymentId = razorpayPaymentId || `pay_test_${Date.now()}`;
      order.razorpaySignature = razorpaySignature || 'test_signature';
    }

    // Update order status
    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
    order.paidAt = new Date();
    await order.save();

    // Deduct stock exactly once
    await deductInventoryForOrder(order);

    // Clear user's shopping bag after confirmed purchase
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully. Your order is confirmed!',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Razorpay Webhook listener (idempotent)
 * @route   POST /api/payments/webhook
 * @access  Public
 */
exports.handleWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // Verify webhook signature if secret configured
    if (webhookSecret) {
      const signature = req.headers['x-razorpay-signature'];
      if (!signature) {
        return res.status(400).json({ success: false, message: 'Missing webhook signature header' });
      }

      const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(body)
        .digest('hex');

      if (signature !== expectedSignature) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
      }
    }

    const event = req.body.event;
    const payload = req.body.payload;

    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentEntity = payload?.payment?.entity;
      const orderEntity = payload?.order?.entity;

      const rzpOrderId = (orderEntity && orderEntity.id) || (paymentEntity && paymentEntity.order_id);

      if (rzpOrderId) {
        const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
        if (order && order.paymentStatus !== 'paid') {
          order.paymentStatus = 'paid';
          order.orderStatus = 'confirmed';
          order.paidAt = new Date();
          order.razorpayPaymentId = paymentEntity?.id || order.razorpayPaymentId;
          await order.save();

          await deductInventoryForOrder(order);
          await Cart.findOneAndUpdate({ user: order.user }, { $set: { items: [] } });
        }
      }
    } else if (event === 'payment.failed') {
      const paymentEntity = payload?.payment?.entity;
      const rzpOrderId = paymentEntity?.order_id;
      if (rzpOrderId) {
        const order = await Order.findOne({ razorpayOrderId: rzpOrderId });
        if (order && order.paymentStatus === 'pending') {
          order.paymentStatus = 'failed';
          await order.save();
        }
      }
    }

    res.status(200).json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
};
