const mongoose = require('mongoose');
const StylistConversation = require('../models/StylistConversation');
const { processStylistChat } = require('../services/stylistEngine');

/**
 * Generate a concise, stylish title for a conversation from the user's first prompt
 */
function deriveConversationTitle(userMessage) {
  const clean = userMessage.trim();
  if (clean.length <= 35) return clean;
  return clean.slice(0, 32) + '...';
}

/**
 * Send a message to the AI Stylist and receive a response
 * POST /api/stylist/chat
 */
const sendStylistMessage = async (req, res, next) => {
  try {
    const { conversationId, message } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required',
      });
    }

    let conversation;

    if (conversationId) {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid conversation ID format',
        });
      }

      conversation = await StylistConversation.findOne({
        _id: conversationId,
        userId: req.user._id,
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found or access denied',
        });
      }
    } else {
      // Create new conversation session
      conversation = new StylistConversation({
        userId: req.user._id,
        title: deriveConversationTitle(message),
        messages: [],
      });
    }

    // Call Stylist Engine
    const stylistResult = await processStylistChat({
      user: req.user,
      conversationHistory: conversation.messages,
      userMessage: message.trim(),
    });

    // Append User message
    conversation.messages.push({
      role: 'user',
      content: message.trim(),
      createdAt: new Date(),
    });

    // Append Assistant message
    conversation.messages.push({
      role: 'assistant',
      content: stylistResult.message,
      referencedOutfit: stylistResult.outfit || null,
      referencedClothingItems: stylistResult.referencedClothingItemIds || [],
      createdAt: new Date(),
    });

    // Auto-update title if it was default
    if (conversation.messages.length === 2 && conversation.title === 'Personal Style Consultation') {
      conversation.title = deriveConversationTitle(message);
    }

    await conversation.save();

    // Populate referenced items so client receives full garment image URLs and details
    await conversation.populate([
      { path: 'messages.referencedClothingItems' },
      { path: 'messages.referencedOutfit.items.clothingItemId' },
    ]);

    const latestMessage = conversation.messages[conversation.messages.length - 1];

    return res.status(200).json({
      success: true,
      conversationId: conversation._id,
      message: latestMessage,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all stylist conversations for the authenticated user
 * GET /api/stylist/conversations
 */
const getConversations = async (req, res, next) => {
  try {
    const conversations = await StylistConversation.find({ userId: req.user._id })
      .select('title messages createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    const formatted = conversations.map((conv) => {
      const lastMsg = conv.messages && conv.messages.length > 0
        ? conv.messages[conv.messages.length - 1]
        : null;

      return {
        _id: conv._id,
        title: conv.title,
        messageCount: conv.messages ? conv.messages.length : 0,
        lastMessage: lastMsg ? {
          role: lastMsg.role,
          content: lastMsg.content.slice(0, 100),
          createdAt: lastMsg.createdAt,
        } : null,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: formatted.length,
      conversations: formatted,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get full conversation with populated garment items
 * GET /api/stylist/conversations/:id
 */
const getConversationById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation ID format',
      });
    }

    const conversation = await StylistConversation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate([
      { path: 'messages.referencedClothingItems' },
      { path: 'messages.referencedOutfit.items.clothingItemId' },
    ]);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied',
      });
    }

    return res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a stylist conversation
 * DELETE /api/stylist/conversations/:id
 */
const deleteConversation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid conversation ID format',
      });
    }

    const conversation = await StylistConversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Conversation deleted',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendStylistMessage,
  getConversations,
  getConversationById,
  deleteConversation,
};
