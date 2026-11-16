const mongoose = require('mongoose');
const { ClothingItem, VALID_CATEGORIES } = require('../models/ClothingItem');
const { uploadClothingImage, deleteClothingImage } = require('../config/cloudinary');
const { analyzeClothingImage } = require('../services/geminiService');

/**
 * Helper to construct base host URL for file paths
 */
const getHostUrl = (req) => {
  const protocol = req.protocol;
  const host = req.get('host');
  return `${protocol}://${host}`;
};

/**
 * @desc    Analyze clothing image with Gemini AI
 * @route   POST /api/wardrobe/analyze
 * @access  Private
 */
const analyzeImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach an image file to analyze',
      });
    }

    const hostUrl = getHostUrl(req);

    // Run parallel image upload to Cloudinary/storage and Gemini image analysis
    const [uploadResult, analysisResult] = await Promise.all([
      uploadClothingImage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        hostUrl
      ),
      analyzeClothingImage(req.file.buffer, req.file.mimetype),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Clothing item analyzed successfully',
      imageUrl: uploadResult.imageUrl,
      cloudinaryPublicId: uploadResult.cloudinaryPublicId,
      analysis: analysisResult,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new clothing item in wardrobe
 * @route   POST /api/wardrobe
 * @access  Private
 */
const createClothingItem = async (req, res, next) => {
  try {
    let {
      name,
      category,
      subcategory,
      primaryColor,
      secondaryColors,
      pattern,
      occasions,
      styleTags,
      imageUrl,
      cloudinaryPublicId,
      isFavorite,
    } = req.body;

    const hostUrl = getHostUrl(req);

    // If an image file was provided in this request
    if (req.file) {
      const uploadResult = await uploadClothingImage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        hostUrl
      );
      imageUrl = uploadResult.imageUrl;
      cloudinaryPublicId = uploadResult.cloudinaryPublicId;
    }

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'A clothing photograph is required',
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Clothing item name is required',
      });
    }

    const normalizedCategory = String(category || '').toLowerCase().trim();
    if (!VALID_CATEGORIES.includes(normalizedCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
      });
    }

    // Safely parse array fields if passed as JSON strings from FormData
    const parseArray = (field) => {
      if (Array.isArray(field)) return field;
      if (typeof field === 'string') {
        try {
          const parsed = JSON.parse(field);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          return field.split(',').map((s) => s.trim()).filter(Boolean);
        }
      }
      return [];
    };

    const newItem = await ClothingItem.create({
      userId: req.user._id, // Enforce authenticated user ownership
      name: name.trim(),
      category: normalizedCategory,
      subcategory: subcategory ? String(subcategory).trim() : '',
      primaryColor: primaryColor ? String(primaryColor).toLowerCase().trim() : '',
      secondaryColors: parseArray(secondaryColors),
      pattern: pattern ? String(pattern).trim() : 'solid',
      occasions: parseArray(occasions),
      styleTags: parseArray(styleTags),
      imageUrl,
      cloudinaryPublicId: cloudinaryPublicId || '',
      isFavorite: isFavorite === 'true' || isFavorite === true,
    });

    return res.status(201).json({
      success: true,
      message: 'Clothing item added to your digital wardrobe',
      item: newItem,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's wardrobe items with search, filter, and pagination
 * @route   GET /api/wardrobe
 * @access  Private
 */
const getWardrobeItems = async (req, res, next) => {
  try {
    const {
      category,
      search,
      favorite,
      page = 1,
      limit = 20,
      sort = '-createdAt',
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNumber - 1) * limitNumber;

    // Base query scoped exclusively to authenticated user
    const query = { userId: req.user._id };

    // Category filter
    if (category && category !== 'all') {
      const normalizedCat = String(category).toLowerCase().trim();
      if (VALID_CATEGORIES.includes(normalizedCat)) {
        query.category = normalizedCat;
      }
    }

    // Favorite filter
    if (favorite === 'true' || favorite === true) {
      query.isFavorite = true;
    }

    // Search query across name, subcategory, and style tags
    if (search && String(search).trim()) {
      const searchRegex = new RegExp(String(search).trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { subcategory: searchRegex },
        { styleTags: searchRegex },
        { primaryColor: searchRegex },
      ];
    }

    const [items, total] = await Promise.all([
      ClothingItem.find(query).sort(sort).skip(skip).limit(limitNumber),
      ClothingItem.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: items.length,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / limitNumber) || 1,
      items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single clothing item details
 * @route   GET /api/wardrobe/:id
 * @access  Private
 */
const getClothingItemById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item identifier',
      });
    }

    const item = await ClothingItem.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found in your wardrobe',
      });
    }

    return res.status(200).json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update clothing item details
 * @route   PUT /api/wardrobe/:id
 * @access  Private
 */
const updateClothingItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item identifier',
      });
    }

    const item = await ClothingItem.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found in your wardrobe',
      });
    }

    const hostUrl = getHostUrl(req);

    // If new image is uploaded, upload new one and delete old one
    if (req.file) {
      const uploadResult = await uploadClothingImage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        hostUrl
      );

      // Clean up previous image
      if (item.cloudinaryPublicId) {
        await deleteClothingImage(item.cloudinaryPublicId);
      }

      item.imageUrl = uploadResult.imageUrl;
      item.cloudinaryPublicId = uploadResult.cloudinaryPublicId;
    }

    const parseArray = (field) => {
      if (Array.isArray(field)) return field;
      if (typeof field === 'string') {
        try {
          const parsed = JSON.parse(field);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          return field.split(',').map((s) => s.trim()).filter(Boolean);
        }
      }
      return undefined;
    };

    const {
      name,
      category,
      subcategory,
      primaryColor,
      secondaryColors,
      pattern,
      occasions,
      styleTags,
      isFavorite,
    } = req.body;

    if (name) item.name = name.trim();
    if (category && VALID_CATEGORIES.includes(category.toLowerCase())) {
      item.category = category.toLowerCase().trim();
    }
    if (subcategory !== undefined) item.subcategory = String(subcategory).trim();
    if (primaryColor !== undefined) item.primaryColor = String(primaryColor).toLowerCase().trim();
    if (secondaryColors !== undefined) item.secondaryColors = parseArray(secondaryColors) || [];
    if (pattern !== undefined) item.pattern = String(pattern).trim();
    if (occasions !== undefined) item.occasions = parseArray(occasions) || [];
    if (styleTags !== undefined) item.styleTags = parseArray(styleTags) || [];
    if (isFavorite !== undefined) item.isFavorite = isFavorite === 'true' || isFavorite === true;

    await item.save();

    return res.status(200).json({
      success: true,
      message: 'Clothing item updated successfully',
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete clothing item from wardrobe
 * @route   DELETE /api/wardrobe/:id
 * @access  Private
 */
const deleteClothingItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item identifier',
      });
    }

    const item = await ClothingItem.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found in your wardrobe',
      });
    }

    // Delete image from storage
    if (item.cloudinaryPublicId) {
      await deleteClothingImage(item.cloudinaryPublicId);
    }

    await item.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Clothing item removed from your wardrobe',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle favorite status of a clothing item
 * @route   PATCH /api/wardrobe/:id/favorite
 * @access  Private
 */
const toggleFavorite = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item identifier',
      });
    }

    const item = await ClothingItem.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found in your wardrobe',
      });
    }

    item.isFavorite = !item.isFavorite;
    await item.save();

    return res.status(200).json({
      success: true,
      message: item.isFavorite ? 'Added to favorites' : 'Removed from favorites',
      isFavorite: item.isFavorite,
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Record a wear event for a clothing item
 * @route   PATCH /api/wardrobe/:id/wear
 * @access  Private
 */
const recordWear = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item identifier',
      });
    }

    const item = await ClothingItem.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found in your wardrobe',
      });
    }

    item.wearCount += 1;
    item.lastWornAt = new Date();
    await item.save();

    return res.status(200).json({
      success: true,
      message: `Wear count updated (${item.wearCount})`,
      wearCount: item.wearCount,
      lastWornAt: item.lastWornAt,
      item,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeImage,
  createClothingItem,
  getWardrobeItems,
  getClothingItemById,
  updateClothingItem,
  deleteClothingItem,
  toggleFavorite,
  recordWear,
};
