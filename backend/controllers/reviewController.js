// Review Controller

const { query, callProcedure } = require('../config/db');

// Get recent reviews
exports.getRecentReviews = async (req, res, next) => {
    try {
        const reviews = await query('SELECT * FROM vw_recent_reviews LIMIT 20');
        res.json({ success: true, reviews });
    } catch (error) {
        next(error);
    }
};

// Get review by ID
exports.getReviewById = async (req, res, next) => {
    try {
        const { reviewId } = req.params;
        
        const reviews = await query(
            `SELECT r.*, u.name as reviewer_name, m.title as movie_title
             FROM review r
             JOIN user u ON r.user_id = u.user_id
             JOIN movie m ON r.movie_id = m.movie_id
             WHERE r.review_id = ?`,
            [reviewId]
        );
        
        if (reviews.length === 0) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }
        
        res.json({ success: true, review: reviews[0] });
    } catch (error) {
        next(error);
    }
};

// Create new review
exports.createReview = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { movie_id, rating, review_text } = req.body;
        
        if (!movie_id || !rating || !review_text) {
            return res.status(400).json({ success: false, message: 'Please provide movie_id, rating, and review_text' });
        }
        
        if (rating < 1 || rating > 10) {
            return res.status(400).json({ success: false, message: 'Rating must be between 1 and 10' });
        }
        
        const result = await callProcedure('sp_add_review', [userId, movie_id, rating, review_text]);
        res.status(201).json({ success: true, message: 'Review created successfully', review_id: result.review_id });
    } catch (error) {
        if (error.message.includes('already reviewed')) {
            return res.status(409).json({ success: false, message: 'You have already reviewed this movie' });
        }
        next(error);
    }
};

// Update review
exports.updateReview = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { reviewId } = req.params;
        const { rating, review_text } = req.body;
        
        const reviews = await query('SELECT * FROM review WHERE review_id = ? AND user_id = ?', [reviewId, userId]);
        
        if (reviews.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only edit your own reviews' });
        }
        
        const movieId = reviews[0].movie_id;
        
        await query(
            'UPDATE review SET rating = ?, review_text = ? WHERE review_id = ?',
            [rating || reviews[0].rating, review_text || reviews[0].review_text, reviewId]
        );
        
        await callProcedure('sp_update_movie_rating', [movieId]);
        res.json({ success: true, message: 'Review updated successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete review
exports.deleteReview = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { reviewId } = req.params;
        
        const reviews = await query('SELECT * FROM review WHERE review_id = ? AND user_id = ?', [reviewId, userId]);
        
        if (reviews.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only delete your own reviews' });
        }
        
        const movieId = reviews[0].movie_id;
        
        await query('DELETE FROM review WHERE review_id = ?', [reviewId]);
        await callProcedure('sp_update_movie_rating', [movieId]);
        
        res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get user's reviews
exports.getUserReviews = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const reviews = await query(
            `SELECT r.*, m.title as movie_title, m.poster_url
             FROM review r JOIN movie m ON r.movie_id = m.movie_id
             WHERE r.user_id = ? ORDER BY r.created_at DESC`,
            [userId]
        );
        
        res.json({ success: true, reviews });
    } catch (error) {
        next(error);
    }
};

// Check if user can review a movie
exports.canReview = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { movieId } = req.params;
        
        const existing = await query('SELECT review_id FROM review WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
        
        res.json({
            success: true,
            canReview: existing.length === 0,
            existingReviewId: existing.length > 0 ? existing[0].review_id : null
        });
    } catch (error) {
        next(error);
    }
};
