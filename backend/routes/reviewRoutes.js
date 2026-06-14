// Review Routes

const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', reviewController.getRecentReviews);
router.get('/:reviewId', reviewController.getReviewById);
router.post('/', isAuthenticated, reviewController.createReview);
router.put('/:reviewId', isAuthenticated, reviewController.updateReview);
router.delete('/:reviewId', isAuthenticated, reviewController.deleteReview);
router.get('/user/:userId', reviewController.getUserReviews);
router.get('/can-review/:movieId', isAuthenticated, reviewController.canReview);

module.exports = router;
