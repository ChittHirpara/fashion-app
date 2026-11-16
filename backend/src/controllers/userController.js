const User = require('../models/User');

/**
 * @desc    Get user fashion profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update personalized fashion profile preferences
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const {
      stylePreferences,
      favoriteColors,
      preferredCategories,
      preferredOccasions,
      fashionPreferences,
      fullName,
      profileImage,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (stylePreferences !== undefined) {
      user.stylePreferences = Array.isArray(stylePreferences) ? stylePreferences : [];
    }

    if (favoriteColors !== undefined) {
      user.favoriteColors = Array.isArray(favoriteColors) ? favoriteColors : [];
    }

    if (preferredCategories !== undefined) {
      user.preferredCategories = Array.isArray(preferredCategories) ? preferredCategories : [];
    }

    if (preferredOccasions !== undefined) {
      user.preferredOccasions = Array.isArray(preferredOccasions) ? preferredOccasions : [];
    }

    if (fashionPreferences !== undefined) {
      user.fashionPreferences = fashionPreferences;
    }

    if (fullName) {
      user.fullName = fullName.trim();
    }

    if (profileImage !== undefined) {
      user.profileImage = profileImage;
    }

    // Mark style profile as completed
    user.styleProfileCompleted = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Fashion profile updated successfully',
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
