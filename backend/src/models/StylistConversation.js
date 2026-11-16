const mongoose = require('mongoose');

const outfitItemSchema = new mongoose.Schema(
  {
    clothingItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClothingItem',
      required: true,
    },
    role: {
      type: String,
      default: 'top',
    },
  },
  { _id: false }
);

const messageOutfitSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Curated Ensemble' },
    description: { type: String, default: '' },
    style: { type: String, default: 'Casual' },
    occasion: { type: String, default: 'Everyday' },
    matchScore: { type: Number, default: 88 },
    stylingTips: { type: [String], default: [] },
    items: [outfitItemSchema],
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: [true, 'Message role is required'],
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      maxlength: [5000, 'Message cannot exceed 5000 characters'],
    },
    referencedOutfit: {
      type: messageOutfitSchema,
      default: null,
    },
    referencedClothingItems: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ClothingItem',
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const stylistConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Personal Style Consultation',
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

stylistConversationSchema.index({ userId: 1, updatedAt: -1 });

const StylistConversation = mongoose.model(
  'StylistConversation',
  stylistConversationSchema
);

module.exports = StylistConversation;
