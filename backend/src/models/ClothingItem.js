const mongoose = require('mongoose');

const VALID_CATEGORIES = [
  'tops',
  'bottoms',
  'dresses',
  'outerwear',
  'shoes',
  'accessories',
];

const clothingItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Clothing image URL is required'],
    },
    cloudinaryPublicId: {
      type: String,
      default: '',
    },
    name: {
      type: String,
      required: [true, 'Clothing item name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      lowercase: true,
      trim: true,
      enum: {
        values: VALID_CATEGORIES,
        message: '{VALUE} is not a supported category',
      },
      index: true,
    },
    subcategory: {
      type: String,
      trim: true,
      default: '',
    },
    primaryColor: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    secondaryColors: {
      type: [String],
      default: [],
    },
    pattern: {
      type: String,
      trim: true,
      default: 'solid',
    },
    occasions: {
      type: [String],
      default: [],
    },
    styleTags: {
      type: [String],
      default: [],
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
    wearCount: {
      type: Number,
      default: 0,
      min: [0, 'Wear count cannot be negative'],
    },
    lastWornAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for optimal query performance
clothingItemSchema.index({ userId: 1, category: 1 });
clothingItemSchema.index({ userId: 1, isFavorite: 1 });
clothingItemSchema.index({ userId: 1, createdAt: -1 });
clothingItemSchema.index({ name: 'text', subcategory: 'text' });

const ClothingItem = mongoose.model('ClothingItem', clothingItemSchema);

module.exports = {
  ClothingItem,
  VALID_CATEGORIES,
};
