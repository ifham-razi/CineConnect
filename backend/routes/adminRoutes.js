// Admin Routes

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/auth');

// Dashboard
router.get('/dashboard/stats', isAdmin, adminController.getDashboardStats);
router.get('/dashboard/recent-activity', isAdmin, adminController.getRecentActivity);

// Movie Management
router.get('/movies', isAdmin, adminController.getAllMovies);
router.post('/movies', isAdmin, adminController.addMovie);
router.put('/movies/:movieId', isAdmin, adminController.updateMovie);
router.delete('/movies/:movieId', isAdmin, adminController.deleteMovie);

// Genre Management
router.get('/genres', isAdmin, adminController.getAllGenres);
router.post('/genres', isAdmin, adminController.addGenre);
router.put('/genres/:genreId', isAdmin, adminController.updateGenre);
router.delete('/genres/:genreId', isAdmin, adminController.deleteGenre);

// User Management
router.get('/users', isAdmin, adminController.getAllUsers);
router.get('/users/:userId', isAdmin, adminController.getUserDetails);
router.put('/users/:userId/status', isAdmin, adminController.updateUserStatus);
router.delete('/users/:userId', isAdmin, adminController.deleteUser);

// Content Moderation
router.get('/moderation/posts', isAdmin, adminController.getFlaggedPosts);
router.delete('/moderation/posts/:postId', isAdmin, adminController.deletePost);
router.get('/moderation/reviews', isAdmin, adminController.getFlaggedReviews);
router.delete('/moderation/reviews/:reviewId', isAdmin, adminController.deleteReview);
router.delete('/moderation/comments/:commentId', isAdmin, adminController.deleteComment);

// Restricted Words
router.get('/restricted-words', isAdmin, adminController.getRestrictedWords);
router.post('/restricted-words', isAdmin, adminController.addRestrictedWord);
router.delete('/restricted-words/:wordId', isAdmin, adminController.deleteRestrictedWord);

// Reports
router.get('/reports/top-movies', isAdmin, adminController.getTopMoviesReport);
router.get('/reports/active-users', isAdmin, adminController.getActiveUsersReport);
router.get('/reports/popular-forums', isAdmin, adminController.getPopularForumsReport);

// Audit Logs
router.get('/audit-logs', isAdmin, adminController.getAuditLogs);

module.exports = router;
