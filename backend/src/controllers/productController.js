const mongoose = require('mongoose');
const Product = require('../models/Product');
const { ClothingItem } = require('../models/ClothingItem');
const { CATEGORIES_CONFIG, ALL_SUBCATEGORIES } = require('../config/categories');
const { matchProductWithWardrobe } = require('../services/wardrobeMatcher');

/**
 * Helper to escape regex special characters for safe search queries
 */
const escapeRegex = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').trim();
};

/**
 * Helper to clean public product response
 * Prevents sensitive internal fields from leaking
 */
const formatPublicProduct = (doc) => {
  const p = doc.toObject ? doc.toObject({ virtuals: true }) : doc;

  const formattedVariants = (p.variants || [])
    .filter((v) => v.isActive !== false)
    .map((v) => ({
      id: v._id ? v._id.toString() : undefined,
      sku: v.sku,
      color: v.color,
      colorCode: v.colorCode,
      size: v.size,
      price: typeof v.price === 'number' ? Math.round(v.price / 100) : p.priceInRupees,
      priceInPaise: v.price,
      compareAtPrice: typeof v.compareAtPrice === 'number' ? Math.round(v.compareAtPrice / 100) : null,
      compareAtPriceInPaise: v.compareAtPrice || null,
      stock: v.stock || 0,
      inStock: (v.stock || 0) > 0,
      images: v.images || [],
      isActive: Boolean(v.isActive),
    }));

  return {
    id: p._id.toString(),
    _id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    subtitle: p.subtitle || '',
    description: p.description,
    price: p.priceInRupees || Math.round((p.price || 0) / 100),
    priceInPaise: p.price,
    compareAtPrice: p.compareAtPriceInRupees || (p.compareAtPrice ? Math.round(p.compareAtPrice / 100) : null),
    compareAtPriceInPaise: p.compareAtPrice || null,
    category: p.category,
    subcategory: p.subcategory,
    gender: p.gender,
    images: p.images || [],
    imageUrl: p.imageUrl || (p.images && p.images[0]) || '',
    additionalImages: p.images && p.images.length > 1 ? p.images.slice(1) : [],
    colors: p.colors || [],
    sizes: p.sizes || [],
    stock: p.stock || 0,
    inStock: (p.stock || 0) > 0,
    variants: formattedVariants,
    collection: p.collectionName || 'Quiet Luxury',
    composition: p.composition || p.material || '',
    material: p.material || p.composition || '',
    care: p.care || p.careInstructions || '',
    careInstructions: p.careInstructions || p.care || '',
    fitInformation:
      p.fitInformation ||
      'Tailored relaxed silhouette. Designed for an effortless contemporary drape.',
    sizeGuide: p.sizeGuide || [],
    details: p.details || [],
    isFeatured: Boolean(p.isFeatured),
    isNewArrival: Boolean(p.isNewArrival),
    matchedWardrobePieces: p.matchedWardrobePieces || [],
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

/**
 * @desc    Get all products with filtering, search, sorting & pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      subcategory,
      gender,
      minPrice,
      maxPrice,
      size,
      color,
      inStock,
      sort = 'newest',
      search,
      q,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    // Base query: ONLY active products
    const query = { isActive: true };

    // Category filter
    if (category && typeof category === 'string') {
      const catLower = category.toLowerCase().trim();
      if (catLower === 'new-arrivals') {
        query.isNewArrival = true;
      } else if (catLower === 'clothing') {
        query.category = { $in: ['clothing', 'women', 'men'] };
        query.subcategory = {
          $in: ['t-shirts', 'shirts', 'trousers', 'jeans', 'jackets', 'dresses', 'skirts'],
        };
      } else if (catLower !== 'all') {
        query.category = catLower;
      }
    }

    // Subcategory filter
    if (subcategory && typeof subcategory === 'string') {
      const subLower = subcategory.toLowerCase().trim();
      if (ALL_SUBCATEGORIES.includes(subLower)) {
        query.subcategory = subLower;
      }
    }

    // Gender filter
    if (gender && typeof gender === 'string') {
      const gLower = gender.toLowerCase().trim();
      if (['men', 'women', 'unisex'].includes(gLower)) {
        query.gender = { $in: [gLower, 'unisex'] };
      }
    }

    // Price filtering (converted to minor-units paise)
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) {
        const minVal = Number(minPrice);
        if (!isNaN(minVal) && minVal >= 0) {
          const minPaise = minVal > 100000 ? Math.round(minVal) : Math.round(minVal * 100);
          query.price.$gte = minPaise;
        }
      }
      if (maxPrice !== undefined) {
        const maxVal = Number(maxPrice);
        if (!isNaN(maxVal) && maxVal > 0) {
          const maxPaise = maxVal > 100000 ? Math.round(maxVal) : Math.round(maxVal * 100);
          query.price.$lte = maxPaise;
        }
      }
      if (Object.keys(query.price).length === 0) {
        delete query.price;
      }
    }

    // Size filter (checks sizes array and variants.size)
    if (size && typeof size === 'string') {
      const sanitizedSize = escapeRegex(size);
      if (sanitizedSize) {
        query.$or = [
          { sizes: { $in: [new RegExp(`^${sanitizedSize}$`, 'i')] } },
          { 'variants.size': new RegExp(`^${sanitizedSize}$`, 'i') },
        ];
      }
    }

    // Color filter
    if (color && typeof color === 'string') {
      const sanitizedColor = escapeRegex(color);
      if (sanitizedColor) {
        query.$or = [
          { 'colors.name': { $regex: new RegExp(sanitizedColor, 'i') } },
          { 'variants.color': { $regex: new RegExp(sanitizedColor, 'i') } },
        ];
      }
    }

    // Stock availability
    if (inStock === 'true' || inStock === true) {
      query.stock = { $gt: 0 };
    }

    // Text Search
    const searchQuery = (search || q || '').trim();
    if (searchQuery) {
      const safeTerm = escapeRegex(searchQuery);
      query.$or = [
        { name: { $regex: new RegExp(safeTerm, 'i') } },
        { subcategory: { $regex: new RegExp(safeTerm, 'i') } },
        { category: { $regex: new RegExp(safeTerm, 'i') } },
        { description: { $regex: new RegExp(safeTerm, 'i') } },
        { 'colors.name': { $regex: new RegExp(safeTerm, 'i') } },
      ];
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
      case 'price-low-high':
        sortOptions = { price: 1, _id: -1 };
        break;
      case 'price_desc':
      case 'price-high-low':
        sortOptions = { price: -1, _id: -1 };
        break;
      case 'featured':
        sortOptions = { isFeatured: -1, createdAt: -1 };
        break;
      case 'newest':
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    // Execute query & count
    const [total, rawProducts] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query).sort(sortOptions).skip(skip).limit(limitNum),
    ]);

    const products = rawProducts.map(formatPublicProduct);

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      hasMore: pageNum * limitNum < total,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product by ID or Slug with active variants & size guide
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid product identifier',
      });
    }

    const isMongoId = mongoose.Types.ObjectId.isValid(id);
    const query = {
      isActive: true,
      ...(isMongoId ? { _id: id } : { slug: id.toLowerCase().trim() }),
    };

    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or currently unavailable in the atelier catalog',
      });
    }

    return res.status(200).json({
      success: true,
      product: formatPublicProduct(product),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get related atelier pieces in same category or collection
 * @route   GET /api/products/:id/related
 * @access  Public
 */
const getRelatedProducts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isMongoId = mongoose.Types.ObjectId.isValid(id);
    const query = {
      isActive: true,
      ...(isMongoId ? { _id: id } : { slug: id.toLowerCase().trim() }),
    };

    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 4));

    // Find pieces sharing category or collection, excluding current product
    const related = await Product.find({
      isActive: true,
      _id: { $ne: product._id },
      $or: [
        { category: product.category },
        { subcategory: product.subcategory },
        { collectionName: product.collectionName },
      ],
    })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: related.length,
      products: related.map(formatPublicProduct),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get discrete active variants for a product
 * @route   GET /api/products/:id/variants
 * @access  Public
 */
const getProductVariants = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isMongoId = mongoose.Types.ObjectId.isValid(id);
    const query = {
      isActive: true,
      ...(isMongoId ? { _id: id } : { slug: id.toLowerCase().trim() }),
    };

    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const formatted = formatPublicProduct(product);

    return res.status(200).json({
      success: true,
      productId: product._id.toString(),
      totalVariants: formatted.variants.length,
      inStock: formatted.inStock,
      variants: formatted.variants,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assess AI wardrobe compatibility with user's actual digital wardrobe
 * @route   POST /api/products/:id/wardrobe-match
 * @access  Private (Authenticated User)
 */
const wardrobeMatchProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

    const isMongoId = mongoose.Types.ObjectId.isValid(id);
    const query = {
      isActive: true,
      ...(isMongoId ? { _id: id } : { slug: id.toLowerCase().trim() }),
    };

    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable',
      });
    }

    // Fetch user's authentic digital wardrobe
    const wardrobeItems = await ClothingItem.find({ userId }).sort({ createdAt: -1 });

    // Run neural wardrobe matching engine
    const matchResult = await matchProductWithWardrobe(product, wardrobeItems);

    return res.status(200).json({
      success: true,
      productId: product._id.toString(),
      productName: product.name,
      ...matchResult,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dynamic authoritative categories with real MongoDB product counts
 * @route   GET /api/products/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    const [categoryCounts, subcategoryCounts, totalActiveCount, newArrivalsCount] =
      await Promise.all([
        Product.aggregate([
          { $match: { isActive: true } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
        Product.aggregate([
          { $match: { isActive: true } },
          { $group: { _id: '$subcategory', count: { $sum: 1 } } },
        ]),
        Product.countDocuments({ isActive: true }),
        Product.countDocuments({ isActive: true, isNewArrival: true }),
      ]);

    const catCountMap = {};
    categoryCounts.forEach((c) => {
      catCountMap[c._id] = c.count;
    });

    const subCountMap = {};
    subcategoryCounts.forEach((s) => {
      subCountMap[s._id] = s.count;
    });

    const clothingCount =
      (catCountMap['clothing'] || 0) +
      (catCountMap['women'] || 0) +
      (catCountMap['men'] || 0);

    const categories = CATEGORIES_CONFIG.map((cat) => {
      let count = 0;
      if (cat.id === 'all') {
        count = totalActiveCount;
      } else if (cat.id === 'new-arrivals') {
        count = newArrivalsCount;
      } else if (cat.id === 'clothing') {
        count = clothingCount;
      } else {
        count = catCountMap[cat.id] || 0;
      }

      const enrichedSubcategories = cat.subcategories.map((sub) => ({
        ...sub,
        count: subCountMap[sub.slug] || 0,
      }));

      return {
        ...cat,
        count,
        subcategories: enrichedSubcategories,
      };
    });

    return res.status(200).json({
      success: true,
      totalActiveProducts: totalActiveCount,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Debounced Search with suggestions and match count
 * @route   GET /api/products/search
 * @access  Public
 */
const searchProducts = async (req, res, next) => {
  try {
    const { q = '', limit = 12 } = req.query;
    const sanitizedTerm = escapeRegex(q);
    const limitNum = Math.min(30, Math.max(1, parseInt(limit, 10) || 12));

    if (!sanitizedTerm || sanitizedTerm.length < 1) {
      return res.status(200).json({
        success: true,
        query: '',
        count: 0,
        suggestions: ['Cashmere', 'Blazer', 'Trousers', 'Loafers', 'Silk Blouse', 'Tote'],
        products: [],
      });
    }

    const regex = new RegExp(sanitizedTerm, 'i');

    const query = {
      isActive: true,
      $or: [
        { name: { $regex: regex } },
        { subcategory: { $regex: regex } },
        { category: { $regex: regex } },
        { description: { $regex: regex } },
        { 'colors.name': { $regex: regex } },
      ],
    };

    const [total, rawProducts, matchingSubcategories] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query).limit(limitNum).sort({ isFeatured: -1, createdAt: -1 }),
      Product.distinct('subcategory', query),
    ]);

    const products = rawProducts.map(formatPublicProduct);

    return res.status(200).json({
      success: true,
      query: sanitizedTerm,
      count: products.length,
      total,
      suggestions: matchingSubcategories.slice(0, 5),
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get featured atelier pieces
 * @route   GET /api/products/featured
 * @access  Public
 */
const getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));
    const rawProducts = await Product.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(limit);

    const products = rawProducts.map(formatPublicProduct);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get new arrivals
 * @route   GET /api/products/new-arrivals
 * @access  Public
 */
const getNewArrivals = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 8));
    const rawProducts = await Product.find({ isActive: true, isNewArrival: true })
      .sort({ createdAt: -1 })
      .limit(limit);

    const products = rawProducts.map(formatPublicProduct);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  getRelatedProducts,
  getProductVariants,
  wardrobeMatchProduct,
  getCategories,
  searchProducts,
  getFeaturedProducts,
  getNewArrivals,
};
