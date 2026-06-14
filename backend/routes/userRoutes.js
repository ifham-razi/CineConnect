// User Routes

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/profile', isAuthenticated, userController.getProfile);
router.get('/:userId', userController.getUserById);
router.put('/profile', isAuthenticated, userController.updateProfile);
router.get('/:userId/stats', userController.getUserStats);
router.get('/:userId/watchlist', userController.getWatchlist);
router.post('/watchlist', isAuthenticated, userController.addToWatchlist);
router.put('/watchlist/:movieId', isAuthenticated, userController.updateWatchlistStatus);
router.delete('/watchlist/:movieId', isAuthenticated, userController.removeFromWatchlist);
router.get('/notifications/all', isAuthenticated, userController.getNotifications);
router.put('/notifications/:notificationId/seen', isAuthenticated, userController.markNotificationSeen);
router.put('/notifications/mark-all-seen', isAuthenticated, userController.markAllNotificationsSeen);
router.get('/:userId/recommendations', userController.getRecommendations);
router.get('/search/:query', userController.searchUsers);

module.exports = router;
