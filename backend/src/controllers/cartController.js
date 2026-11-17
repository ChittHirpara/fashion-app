const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const FREE_DELIVERY_THRESHOLD_PAISE = 300000; // ₹3,000 in paise
const STANDARD_DELIVERY_FEE_PAISE = 49000; // ₹490 in paise

/**
 * Recalculate and format entire cart with live product and stock validation
 */
const enrichAndCalculateCart = async (cart) => {
  if (!cart) return null;

  // Collect all unique product IDs
  const productIds = [
    ...new Set(cart.items.map((item) => item.product.toString())),
  ];

  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map();
  products.forEach((p) => productMap.set(p._id.toString(), p));

  const warnings = [];
  let subtotalPaise = 0;
  let totalQuantity = 0;

  const enrichedItems = cart.items.map((item) => {
    const prod = productMap.get(item.product.toString());

    let currentPricePaise = item.priceAtAddition;
    let availableStock = 0;
    let isOutOfStock = false;
    let exceedsStock = false;
    let isAvailable = false;
    let matchedVariant = null;

    if (prod && prod.isActive !== false) {
      isAvailable = true;

      // Find matching variant
      if (Array.isArray(prod.variants) && prod.variants.length > 0) {
        matchedVariant =
          prod.variants.find(
            (v) =>
              (item.variantId && v._id.toString() === item.variantId.toString()) ||
              (item.sku && v.sku === item.sku) ||
              (v.color.toLowerCase() === item.color.toLowerCase() &&
                v.size.toUpperCase() === item.size.toUpperCase())
          ) || null;
      }

      if (matchedVariant) {
        currentPricePaise = matchedVariant.price;
        availableStock = matchedVariant.stock;
        isOutOfStock = matchedVariant.stock <= 0;
      } else {
        currentPricePaise = prod.price;
        availableStock = prod.stock;
        isOutOfStock = prod.stock <= 0;
      }

      if (isOutOfStock) {
        warnings.push(`${item.productSnapshot?.name || prod.name} (${item.size}) is currently out of stock.`);
      } else if (item.quantity > availableStock) {
        exceedsStock = true;
        warnings.push(
          `Requested ${item.quantity} units for ${item.productSnapshot?.name || prod.name} (${item.size}), but only ${availableStock} remain in stock.`
        );
      }
    } else {
      isOutOfStock = true;
      warnings.push(`One or more items in your bag are no longer available.`);
    }

    const itemSubtotalPaise = currentPricePaise * item.quantity;
    subtotalPaise += itemSubtotalPaise;
    totalQuantity += item.quantity;

    const prodRupees = Math.round(currentPricePaise / 100);

    return {
      _id: item._id,
      id: item._id.toString(),
      product: {
        id: prod ? prod._id.toString() : item.product.toString(),
        _id: prod ? prod._id : item.product,
        name: prod ? prod.name : item.productSnapshot?.name || 'Editorial Garment',
        slug: prod ? prod.slug : '',
        imageUrl:
          (matchedVariant && matchedVariant.images && matchedVariant.images[0]) ||
          (prod && prod.imageUrl) ||
          item.productSnapshot?.imageUrl ||
          '',
        collection: prod ? (prod.collectionName || 'Atelier') : (item.productSnapshot?.collectionName || 'Atelier'),
        category: prod ? prod.category : 'clothing',
        isActive: isAvailable,
      },
      sku: item.sku,
      variantId: item.variantId,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: prodRupees,
      priceInPaise: currentPricePaise,
      subtotal: Math.round(itemSubtotalPaise / 100),
      subtotalInPaise: itemSubtotalPaise,
      availableStock,
      isOutOfStock,
      exceedsStock,
      productSnapshot: item.productSnapshot,
      addedAt: item.addedAt,
    };
  });

  const isDeliveryFree = subtotalPaise >= FREE_DELIVERY_THRESHOLD_PAISE || subtotalPaise === 0;
  const deliveryFeePaise = isDeliveryFree ? 0 : STANDARD_DELIVERY_FEE_PAISE;
  const discountPaise = 0; // Baseline: no unverified coupon discounts
  const totalPaise = subtotalPaise + deliveryFeePaise - discountPaise;

  return {
    _id: cart._id,
    user: cart.user,
    items: enrichedItems,
    summary: {
      subtotal: Math.round(subtotalPaise / 100),
      subtotalInPaise: subtotalPaise,
      deliveryFee: Math.round(deliveryFeePaise / 100),
      deliveryFeeInPaise: deliveryFeePaise,
      isDeliveryFree,
      freeDeliveryThreshold: Math.round(FREE_DELIVERY_THRESHOLD_PAISE / 100),
      freeDeliveryThresholdInPaise: FREE_DELIVERY_THRESHOLD_PAISE,
      discount: Math.round(discountPaise / 100),
      discountInPaise: discountPaise,
      total: Math.round(totalPaise / 100),
      totalInPaise: totalPaise,
      itemCount: totalQuantity,
      warnings,
    },
    updatedAt: cart.updatedAt,
  };
};

/**
 * @desc    Get user's shopping bag
 * @route   GET /api/cart
 * @access  Private
 */
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const calculatedCart = await enrichAndCalculateCart(cart);

    res.status(200).json({
      success: true,
      cart: calculatedCart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add item / variant to bag
 * @route   POST /api/cart/items
 * @access  Private
 */
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, sku, variantId, size, color, quantity = 1 } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid productId is required',
      });
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer greater than or equal to 1',
      });
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable',
      });
    }

    const chosenSize = (size || (product.sizes && product.sizes[0]) || 'Standard').trim();
    const chosenColor = (
      color || (product.colors && product.colors[0]?.name) || 'Standard'
    ).trim();

    // Match variant
    let matchedVariant = null;
    if (Array.isArray(product.variants) && product.variants.length > 0) {
      if (variantId && mongoose.Types.ObjectId.isValid(variantId)) {
        matchedVariant = product.variants.find(
          (v) => v._id.toString() === variantId.toString()
        );
      }
      if (!matchedVariant && sku) {
        matchedVariant = product.variants.find((v) => v.sku === sku);
      }
      if (!matchedVariant) {
        matchedVariant = product.variants.find(
          (v) =>
            v.color.toLowerCase() === chosenColor.toLowerCase() &&
            v.size.toUpperCase() === chosenSize.toUpperCase()
        );
      }
    }

    const liveStock = matchedVariant ? matchedVariant.stock : (product.stock || 0);
    const unitPricePaise = matchedVariant ? matchedVariant.price : product.price;
    const finalSku = matchedVariant ? matchedVariant.sku : (sku || `SKU-${product._id}-${chosenSize}`);

    if (liveStock <= 0) {
      return res.status(400).json({
        success: false,
        message: `This piece in ${chosenColor} / size ${chosenSize} is currently out of stock`,
      });
    }

    if (parsedQuantity > liveStock) {
      return res.status(400).json({
        success: false,
        message: `Cannot add ${parsedQuantity} items. Only ${liveStock} remaining in stock.`,
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Check if duplicate variant already exists in cart
    const existingIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId.toString() &&
        item.size.toUpperCase() === chosenSize.toUpperCase() &&
        item.color.toLowerCase() === chosenColor.toLowerCase()
    );

    if (existingIndex > -1) {
      const currentQty = cart.items[existingIndex].quantity;
      const combinedQty = currentQty + parsedQuantity;

      if (combinedQty > liveStock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more. You have ${currentQty} in your bag and only ${liveStock} exist in stock.`,
        });
      }

      cart.items[existingIndex].quantity = combinedQty;
      // Refresh snapshot and price
      cart.items[existingIndex].priceAtAddition = unitPricePaise;
    } else {
      cart.items.unshift({
        product: product._id,
        sku: finalSku,
        variantId: matchedVariant ? matchedVariant._id : null,
        size: chosenSize,
        color: chosenColor,
        quantity: parsedQuantity,
        priceAtAddition: unitPricePaise,
        productSnapshot: {
          name: product.name,
          imageUrl:
            (matchedVariant && matchedVariant.images && matchedVariant.images[0]) ||
            product.imageUrl ||
            '',
          collectionName: product.collectionName || 'Atelier',
        },
        addedAt: new Date(),
      });
    }

    await cart.save();

    const calculatedCart = await enrichAndCalculateCart(cart);

    res.status(201).json({
      success: true,
      message: 'Item added to your shopping bag',
      cart: calculatedCart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update cart item quantity
 * @route   PATCH /api/cart/items/:itemId
 * @access  Private
 */
exports.updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!itemId || !mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item identifier format',
      });
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer >= 1',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in bag',
      });
    }

    // Verify stock against live product
    const product = await Product.findById(item.product);
    if (product) {
      let liveStock = product.stock || 0;
      if (Array.isArray(product.variants) && product.variants.length > 0) {
        const variant = product.variants.find(
          (v) =>
            (item.variantId && v._id.toString() === item.variantId.toString()) ||
            v.sku === item.sku ||
            (v.color.toLowerCase() === item.color.toLowerCase() &&
              v.size.toUpperCase() === item.size.toUpperCase())
        );
        if (variant) {
          liveStock = variant.stock;
        }
      }

      if (parsedQuantity > liveStock) {
        return res.status(400).json({
          success: false,
          message: `Requested quantity exceeds available stock (${liveStock})`,
        });
      }
    }

    item.quantity = parsedQuantity;
    await cart.save();

    const calculatedCart = await enrichAndCalculateCart(cart);

    res.status(200).json({
      success: true,
      message: 'Bag quantity updated',
      cart: calculatedCart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove item from bag
 * @route   DELETE /api/cart/items/:itemId
 * @access  Private
 */
exports.removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    if (!itemId || !mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item identifier format',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    cart.items = cart.items.filter((item) => item._id.toString() !== itemId.toString());
    await cart.save();

    const calculatedCart = await enrichAndCalculateCart(cart);

    res.status(200).json({
      success: true,
      message: 'Item removed from shopping bag',
      cart: calculatedCart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clear entire bag
 * @route   DELETE /api/cart
 * @access  Private
 */
exports.clearCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    } else {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const calculatedCart = await enrichAndCalculateCart(cart);

    res.status(200).json({
      success: true,
      message: 'Shopping bag cleared',
      cart: calculatedCart,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Merge guest cart items into authenticated user's cart
 * @route   POST /api/cart/merge
 * @access  Private
 */
exports.mergeCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    if (Array.isArray(items) && items.length > 0) {
      for (const guestItem of items) {
        const prodId = guestItem.productId || (guestItem.product && guestItem.product.id) || (guestItem.product && guestItem.product._id);
        if (!prodId || !mongoose.Types.ObjectId.isValid(prodId)) continue;

        const product = await Product.findOne({ _id: prodId, isActive: true });
        if (!product) continue;

        const size = (guestItem.size || product.sizes[0] || 'Standard').trim();
        const color = (guestItem.color || product.colors[0]?.name || 'Standard').trim();
        const qty = Math.max(1, parseInt(guestItem.quantity, 10) || 1);

        let variant = null;
        if (Array.isArray(product.variants) && product.variants.length > 0) {
          variant = product.variants.find(
            (v) =>
              (guestItem.sku && v.sku === guestItem.sku) ||
              (v.color.toLowerCase() === color.toLowerCase() &&
                v.size.toUpperCase() === size.toUpperCase())
          );
        }

        const liveStock = variant ? variant.stock : product.stock;
        if (liveStock <= 0) continue; // Skip out-of-stock items gracefully

        const unitPrice = variant ? variant.price : product.price;
        const sku = variant ? variant.sku : `SKU-${product._id}-${size}`;

        // Check if exists in user cart
        const existing = cart.items.find(
          (item) =>
            item.product.toString() === prodId.toString() &&
            item.size.toUpperCase() === size.toUpperCase() &&
            item.color.toLowerCase() === color.toLowerCase()
        );

        if (existing) {
          // Cap at live stock
          existing.quantity = Math.min(liveStock, existing.quantity + qty);
        } else {
          cart.items.push({
            product: product._id,
            sku,
            variantId: variant ? variant._id : null,
            size,
            color,
            quantity: Math.min(liveStock, qty),
            priceAtAddition: unitPrice,
            productSnapshot: {
              name: product.name,
              imageUrl: (variant && variant.images && variant.images[0]) || product.imageUrl || '',
              collectionName: product.collectionName || 'Atelier',
            },
            addedAt: new Date(),
          });
        }
      }

      await cart.save();
    }

    const calculatedCart = await enrichAndCalculateCart(cart);

    res.status(200).json({
      success: true,
      message: 'Cart merged successfully',
      cart: calculatedCart,
    });
  } catch (error) {
    next(error);
  }
};
