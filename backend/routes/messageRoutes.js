// Message Routes

const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/conversations', isAuthenticated, messageController.getConversations);
router.get('/conversation/:userId', isAuthenticated, messageController.getConversation);
router.post('/send', isAuthenticated, messageController.sendMessage);
router.put('/:messageId/read', isAuthenticated, messageController.markAsRead);
router.put('/conversation/:userId/read-all', isAuthenticated, messageController.markAllAsRead);
router.get('/unread/count', isAuthenticated, messageController.getUnreadCount);
router.delete('/:messageId', isAuthenticated, messageController.deleteMessage);

module.exports = router;
