const mongoose = require('mongoose');
const Outfit = require('../models/Outfit');
const { ClothingItem } = require('../models/ClothingItem');
const { generateOutfitsForUser } = require('../services/outfitEngine');

/**
 * Generate outfit recommendations for the authenticated user
 * POST /api/outfits/generate
 */
const generateOutfits = async (req, res, next) => {
  try {
    const preferences = {
      occasion: req.body.occasion,
      style: req.body.style,
      mood: req.body.mood,
      weather: req.body.weather,
      preferredColors: req.body.preferredColors,
      includeAccessories: req.body.includeAccessories,
      excludeRecentlyWorn: req.body.excludeRecentlyWorn,
      preferredItemIds: req.body.preferredItemIds,
    };

    const result = await generateOutfitsForUser(req.user._id, preferences);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Save an outfit to user's MongoDB collection
 * POST /api/outfits
 */
const saveOutfit = async (req, res, next) => {
  try {
    const {
      name,
      description,
      style,
      occasion,
      mood,
      clothingItems,
      stylingTips,
      colorHarmony,
      matchScore,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Outfit name is required',
      });
    }

    if (!Array.isArray(clothingItems) || clothingItems.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'An outfit must consist of at least 2 clothing items',
      });
    }

    // Security validation: verify all item IDs belong to the authenticated user
    const itemIds = clothingItems.map((ci) => {
      const id = ci.clothingItemId || ci._id || ci.id;
      return new mongoose.Types.ObjectId(String(id));
    });

    const ownedCount = await ClothingItem.countDocuments({
      _id: { $in: itemIds },
      userId: req.user._id,
    });

    if (ownedCount !== itemIds.length) {
      return res.status(403).json({
        success: false,
        message: 'Cross-user protection: One or more clothing items do not belong to your digital wardrobe',
      });
    }

    const sanitizedItems = clothingItems.map((ci) => ({
      clothingItemId: ci.clothingItemId || ci._id || ci.id,
      role: String(ci.role || 'top').toLowerCase(),
    }));

    const outfit = new Outfit({
      userId: req.user._id,
      name: name.trim(),
      description: description ? description.trim() : '',
      style: style ? style.trim() : 'Casual',
      occasion: occasion ? occasion.trim() : 'Everyday',
      mood: mood ? mood.trim() : 'Effortless',
      clothingItems: sanitizedItems,
      stylingTips: Array.isArray(stylingTips) ? stylingTips : [],
      colorHarmony: colorHarmony ? colorHarmony.trim() : 'Neutral and balanced',
      matchScore: typeof matchScore === 'number' ? matchScore : 88,
    });

    await outfit.save();
    await outfit.populate('clothingItems.clothingItemId');

    return res.status(201).json({
      success: true,
      message: 'Outfit saved to your curated looks',
      outfit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List saved outfits for authenticated user
 * GET /api/outfits
 */
const getSavedOutfits = async (req, res, next) => {
  try {
    const { favorite, occasion, page = 1, limit = 20 } = req.query;

    const query = { userId: req.user._id };

    if (favorite === 'true' || favorite === true) {
      query.isFavorite = true;
    }

    if (occasion && typeof occasion === 'string' && occasion.toLowerCase() !== 'all') {
      query.occasion = new RegExp(`^${occasion.trim()}$`, 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [outfits, total] = await Promise.all([
      Outfit.find(query)
        .populate('clothingItems.clothingItemId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Outfit.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: outfits.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      outfits,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single saved outfit by ID
 * GET /api/outfits/:id
 */
const getOutfitById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID format',
      });
    }

    const outfit = await Outfit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('clothingItems.clothingItemId');

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found or access denied',
      });
    }

    return res.status(200).json({
      success: true,
      outfit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle favorite status of a saved outfit
 * POST /api/outfits/:id/favorite and PATCH /api/outfits/:id/favorite
 */
const toggleOutfitFavorite = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID format',
      });
    }

    const outfit = await Outfit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found or access denied',
      });
    }

    outfit.isFavorite = !outfit.isFavorite;
    await outfit.save();
    await outfit.populate('clothingItems.clothingItemId');

    return res.status(200).json({
      success: true,
      isFavorite: outfit.isFavorite,
      outfit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a saved outfit
 * DELETE /api/outfits/:id
 */
const deleteOutfit = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID format',
      });
    }

    const outfit = await Outfit.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found or access denied',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Outfit removed from your curated looks',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark an outfit as worn today (updates individual garment wear metrics)
 * POST /api/outfits/:id/wear
 */
const markOutfitWorn = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID format',
      });
    }

    const outfit = await Outfit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found or access denied',
      });
    }

    const itemIds = outfit.clothingItems.map((ci) => ci.clothingItemId);

    const now = new Date();
    await ClothingItem.updateMany(
      { _id: { $in: itemIds }, userId: req.user._id },
      {
        $inc: { wearCount: 1 },
        $set: { lastWornAt: now },
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Outfit marked as worn today. Garment wear metrics updated.',
      updatedItemCount: itemIds.length,
      lastWornAt: now,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateOutfits,
  saveOutfit,
  getSavedOutfits,
  getOutfitById,
  toggleOutfitFavorite,
  deleteOutfit,
  markOutfitWorn,
};
