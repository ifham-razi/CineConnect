// Movie Controller

const { query, callProcedure } = require('../config/db');

// Get all movies with filters
exports.getAllMovies = async (req, res, next) => {
    try {
        const { genre, year, sort = 'rating' } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        
        let sql = `
            SELECT DISTINCT m.*, 
                   GROUP_CONCAT(DISTINCT g.genre_name) as genres
            FROM movie m
            LEFT JOIN movie_genre mg ON m.movie_id = mg.movie_id
            LEFT JOIN genre g ON mg.genre_id = g.genre_id
        `;
        
        const params = [];
        const conditions = [];
        
        if (genre) {
            conditions.push('g.genre_id = ?');
            params.push(genre);
        }
        
        if (year) {
            conditions.push('m.release_year = ?');
            params.push(year);
        }
        
        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }
        
        sql += ' GROUP BY m.movie_id';
        
        switch (sort) {
            case 'rating':
                sql += ' ORDER BY m.average_rating DESC';
                break;
            case 'views':
                sql += ' ORDER BY m.view_count DESC';
                break;
            case 'newest':
                sql += ' ORDER BY m.release_year DESC, m.created_at DESC';
                break;
            case 'title':
                sql += ' ORDER BY m.title ASC';
                break;
            default:
                sql += ' ORDER BY m.average_rating DESC';
        }
        
        sql += ` LIMIT ${limit} OFFSET ${offset}`;
        
        const movies = await query(sql, params);
        const countResult = await query('SELECT COUNT(*) as total FROM movie');
        const total = countResult[0].total;
        
        res.json({
            success: true,
            movies,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) }
        });
    } catch (error) {
        next(error);
    }
};

// Get trending movies
exports.getTrendingMovies = async (req, res, next) => {
    try {
        const movies = await query('SELECT * FROM vw_top_movies_by_views');
        res.json({ success: true, movies });
    } catch (error) {
        next(error);
    }
};

// Get top rated movies
exports.getTopRatedMovies = async (req, res, next) => {
    try {
        const movies = await query('SELECT * FROM vw_top_movies_by_rating');
        res.json({ success: true, movies });
    } catch (error) {
        next(error);
    }
};

// Get movie by ID
exports.getMovieById = async (req, res, next) => {
    try {
        const { movieId } = req.params;
        
        const movies = await query(
            `SELECT m.*, 
                    GROUP_CONCAT(DISTINCT g.genre_name) as genres,
                    COUNT(DISTINCT r.review_id) as review_count
             FROM movie m
             LEFT JOIN movie_genre mg ON m.movie_id = mg.movie_id
             LEFT JOIN genre g ON mg.genre_id = g.genre_id
             LEFT JOIN review r ON m.movie_id = r.movie_id
             WHERE m.movie_id = ?
             GROUP BY m.movie_id`,
            [movieId]
        );
        
        if (movies.length === 0) {
            return res.status(404).json({ success: false, message: 'Movie not found' });
        }
        
        res.json({ success: true, movie: movies[0] });
    } catch (error) {
        next(error);
    }
};

// Get movies by genre
exports.getMoviesByGenre = async (req, res, next) => {
    try {
        const { genreId } = req.params;
        
        const movies = await query(
            `SELECT m.*, GROUP_CONCAT(DISTINCT g.genre_name) as genres
             FROM movie m
             JOIN movie_genre mg ON m.movie_id = mg.movie_id
             JOIN genre g ON mg.genre_id = g.genre_id
             WHERE m.movie_id IN (SELECT movie_id FROM movie_genre WHERE genre_id = ?)
             GROUP BY m.movie_id
             ORDER BY m.average_rating DESC`,
            [genreId]
        );
        
        res.json({ success: true, movies });
    } catch (error) {
        next(error);
    }
};

// Get all genres
exports.getAllGenres = async (req, res, next) => {
    try {
        const genres = await query('SELECT * FROM genre ORDER BY genre_name');
        res.json({ success: true, genres });
    } catch (error) {
        next(error);
    }
};

// Search movies
exports.searchMovies = async (req, res, next) => {
    try {
        const { query: searchQuery } = req.params;
        
        const movies = await query(
            `SELECT m.*, GROUP_CONCAT(DISTINCT g.genre_name) as genres
             FROM movie m
             LEFT JOIN movie_genre mg ON m.movie_id = mg.movie_id
             LEFT JOIN genre g ON mg.genre_id = g.genre_id
             WHERE m.title LIKE ? OR m.synopsis LIKE ?
             GROUP BY m.movie_id
             ORDER BY m.average_rating DESC
             LIMIT 20`,
            [`%${searchQuery}%`, `%${searchQuery}%`]
        );
        
        res.json({ success: true, movies });
    } catch (error) {
        next(error);
    }
};

// Get movie reviews
exports.getMovieReviews = async (req, res, next) => {
    try {
        const { movieId } = req.params;
        
        const reviews = await query(
            `SELECT r.*, u.name as reviewer_name
             FROM review r
             JOIN user u ON r.user_id = u.user_id
             WHERE r.movie_id = ?
             ORDER BY r.created_at DESC`,
            [movieId]
        );
        
        res.json({ success: true, reviews });
    } catch (error) {
        next(error);
    }
};

// Get movie posts
exports.getMoviePosts = async (req, res, next) => {
    try {
        const { movieId } = req.params;
        
        const posts = await query(
            `SELECT p.*, u.name as author_name,
                    (SELECT COUNT(*) FROM comment WHERE post_id = p.post_id) as comment_count,
                    (SELECT COUNT(*) FROM post_like WHERE post_id = p.post_id) as like_count
             FROM post p
             JOIN user u ON p.user_id = u.user_id
             WHERE p.movie_id = ?
             ORDER BY p.created_at DESC`,
            [movieId]
        );
        
        res.json({ success: true, posts });
    } catch (error) {
        next(error);
    }
};

// Get movie events
exports.getMovieEvents = async (req, res, next) => {
    try {
        const { movieId } = req.params;
        
        const events = await query(
            `SELECT e.*, u.name as host_name,
                    (SELECT COUNT(*) FROM event_participant WHERE event_id = e.event_id) as participant_count
             FROM event e
             JOIN user u ON e.host_id = u.user_id
             WHERE e.movie_id = ? AND e.scheduled_time > NOW()
             ORDER BY e.scheduled_time ASC`,
            [movieId]
        );
        
        res.json({ success: true, events });
    } catch (error) {
        next(error);
    }
};
