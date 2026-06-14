// Movie Routes

const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', movieController.getAllMovies);
router.get('/trending', movieController.getTrendingMovies);
router.get('/top-rated', movieController.getTopRatedMovies);
router.get('/:movieId', movieController.getMovieById);
router.get('/genre/:genreId', movieController.getMoviesByGenre);
router.get('/meta/genres', movieController.getAllGenres);
router.get('/search/:query', movieController.searchMovies);
router.get('/:movieId/reviews', movieController.getMovieReviews);
router.get('/:movieId/posts', movieController.getMoviePosts);
router.get('/:movieId/events', movieController.getMovieEvents);

module.exports = router;
