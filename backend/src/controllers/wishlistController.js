const mongoose = require('mongoose');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

/**
 * Helper to format wishlist product item for API responses
 */
const formatWishlistItem = (item) => {
  const itemObj = item && item.toObject ? item.toObject({ virtuals: true }) : item;
  const prod = itemObj ? itemObj.product : null;
  if (!prod) {
    return {
      _id: itemObj && itemObj._id ? itemObj._id.toString() : '',
      product: null,
      isAvailable: false,
      addedAt: itemObj ? itemObj.addedAt : new Date(),
    };
  }

  const priceInPaise = prod.price || 0;
  const priceInRupees = typeof prod.priceInRupees === 'number'
    ? prod.priceInRupees
    : Math.round(priceInPaise / 100);

  const compareAtPriceInPaise = prod.compareAtPrice || null;
  const compareAtPriceInRupees = compareAtPriceInPaise
    ? Math.round(compareAtPriceInPaise / 100)
    : null;

  return {
    _id: itemObj._id ? itemObj._id.toString() : item._id.toString(),
    addedAt: itemObj.addedAt,
    isAvailable: prod.isActive !== false && (prod.stock || 0) > 0,
    product: {
      id: prod._id ? prod._id.toString() : (prod.id || ''),
      _id: prod._id ? prod._id.toString() : (prod.id || ''),
      name: prod.name || '',
      slug: prod.slug || '',
      price: priceInRupees,
      priceInPaise,
      compareAtPrice: compareAtPriceInRupees,
      compareAtPriceInPaise,
      imageUrl: prod.imageUrl || (prod.images && prod.images[0]) || '',
      images: prod.images || [],
      collection: (prod && prod.collectionName) || 'Atelier',
      category: prod.category || 'clothing',
      sizes: prod.sizes || [],
      colors: prod.colors || [],
      stock: prod.stock || 0,
      inStock: (prod.stock || 0) > 0,
      isActive: prod.isActive !== false,
    },
  };
};

/**
 * @desc    Get user's wishlist
 * @route   GET /api/wishlist
 * @access  Private
 */
exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select:
        'name slug price compareAtPrice imageUrl images collection category sizes colors variants stock isActive',
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, items: [] });
    }

    // Filter out items whose product was permanently removed from MongoDB
    const validItems = (wishlist.items || []).filter((item) => item.product != null);
    if (validItems.length !== wishlist.items.length) {
      wishlist.items = validItems;
      await wishlist.save();
    }

    const formattedItems = validItems.map(formatWishlistItem);

    res.status(200).json({
      success: true,
      count: formattedItems.length,
      items: formattedItems,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add product to wishlist
 * @route   POST /api/wishlist/:productId
 * @access  Private
 */
exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product identifier format',
      });
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or currently unavailable',
      });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, items: [] });
    }

    // Prevent duplicates
    const alreadyExists = wishlist.items.some(
      (item) => item.product && item.product.toString() === productId
    );

    if (alreadyExists) {
      return res.status(200).json({
        success: true,
        message: 'Product already in wishlist',
        count: wishlist.items.length,
        isAdded: false,
      });
    }

    wishlist.items.unshift({
      product: productId,
      addedAt: new Date(),
    });

    await wishlist.save();

    const updatedWishlist = await Wishlist.findById(wishlist._id).populate({
      path: 'items.product',
      select:
        'name slug price compareAtPrice imageUrl images collection category sizes colors variants stock isActive',
    });

    const formattedItems = (updatedWishlist.items || []).map(formatWishlistItem);

    res.status(201).json({
      success: true,
      message: 'Product saved to wishlist',
      count: formattedItems.length,
      isAdded: true,
      items: formattedItems,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove product from wishlist
 * @route   DELETE /api/wishlist/:productId
 * @access  Private
 */
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product identifier format',
      });
    }

    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: 'Wishlist is empty',
        count: 0,
        items: [],
      });
    }

    wishlist.items = wishlist.items.filter(
      (item) =>
        item.product &&
        item.product.toString() !== productId &&
        item._id.toString() !== productId
    );

    await wishlist.save();

    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist',
      count: wishlist.items.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clear entire wishlist
 * @route   DELETE /api/wishlist
 * @access  Private
 */
exports.clearWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.items = [];
      await wishlist.save();
    }

    res.status(200).json({
      success: true,
      message: 'Wishlist cleared successfully',
      count: 0,
      items: [],
    });
  } catch (error) {
    next(error);
  }
};
