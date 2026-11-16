const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  sendStylistMessage,
  getConversations,
  getConversationById,
  deleteConversation,
} = require('../controllers/stylistController');

const router = express.Router();

// All stylist endpoints require JWT authentication
router.use(protect);

// Send message to stylist / start or continue chat
router.post('/chat', sendStylistMessage);

// Conversation management
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationById);
router.delete('/conversations/:id', deleteConversation);

module.exports = router;
