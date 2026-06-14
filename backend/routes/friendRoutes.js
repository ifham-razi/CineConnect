// Friend Routes

const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, friendController.getFriends);
router.get('/requests/pending', isAuthenticated, friendController.getPendingRequests);
router.get('/requests/sent', isAuthenticated, friendController.getSentRequests);
router.post('/request/:userId', isAuthenticated, friendController.sendFriendRequest);
router.put('/request/:userId/accept', isAuthenticated, friendController.acceptFriendRequest);
router.put('/request/:userId/decline', isAuthenticated, friendController.declineFriendRequest);
router.delete('/request/:userId', isAuthenticated, friendController.cancelFriendRequest);
router.delete('/:friendId', isAuthenticated, friendController.removeFriend);
router.get('/status/:userId', isAuthenticated, friendController.checkFriendshipStatus);
router.get('/recommendations', isAuthenticated, friendController.getFriendRecommendations);

module.exports = router;
