const mongoose = require('mongoose');

const outfitItemSchema = new mongoose.Schema(
  {
    clothingItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClothingItem',
      required: [true, 'Clothing item ID is required'],
    },
    role: {
      type: String,
      required: [true, 'Garment role is required'],
      lowercase: true,
      trim: true,
      enum: ['top', 'bottom', 'shoes', 'outerwear', 'accessories', 'dress', 'layer'],
    },
  },
  { _id: false }
);

const outfitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Outfit name is required'],
      trim: true,
      maxlength: [120, 'Outfit name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    style: {
      type: String,
      trim: true,
      default: 'Casual',
    },
    occasion: {
      type: String,
      trim: true,
      default: 'Everyday',
    },
    mood: {
      type: String,
      trim: true,
      default: 'Effortless',
    },
    clothingItems: {
      type: [outfitItemSchema],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length >= 2;
        },
        message: 'An outfit must consist of at least 2 clothing items',
      },
    },
    stylingTips: {
      type: [String],
      default: [],
    },
    colorHarmony: {
      type: String,
      trim: true,
      default: 'Neutral and balanced',
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 85,
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

outfitSchema.index({ userId: 1, createdAt: -1 });
outfitSchema.index({ userId: 1, occasion: 1 });
outfitSchema.index({ userId: 1, isFavorite: 1 });

const Outfit = mongoose.model('Outfit', outfitSchema);

module.exports = Outfit;
