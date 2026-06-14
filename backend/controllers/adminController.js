// Admin Controller

const { query } = require('../config/db');

// Log admin actions
const logAdminAction = async (adminId, operation, targetTable, targetRecordId) => {
    await query(
        'INSERT INTO auditlog (admin_id, operation, target_table, target_record_id) VALUES (?, ?, ?, ?)',
        [adminId, operation, targetTable, targetRecordId]
    );
};

// Get dashboard stats
exports.getDashboardStats = async (req, res, next) => {
    try {
        const stats = {};
        
        const userCount = await query('SELECT COUNT(*) as count FROM user');
        stats.totalUsers = userCount[0].count;
        
        const movieCount = await query('SELECT COUNT(*) as count FROM movie');
        stats.totalMovies = movieCount[0].count;
        
        const reviewCount = await query('SELECT COUNT(*) as count FROM review');
        stats.totalReviews = reviewCount[0].count;
        
        const eventCount = await query('SELECT COUNT(*) as count FROM event WHERE scheduled_time > NOW()');
        stats.activeEvents = eventCount[0].count;
        
        res.json({ success: true, stats });
    } catch (error) {
        next(error);
    }
};

// Get recent activity
exports.getRecentActivity = async (req, res, next) => {
    try {
        const reviews = await query(
            `SELECT r.*, u.name as user_name, m.title as movie_title, 'review' as activity_type
             FROM review r JOIN user u ON r.user_id = u.user_id JOIN movie m ON r.movie_id = m.movie_id
             ORDER BY r.created_at DESC LIMIT 5`
        );
        
        const posts = await query(
            `SELECT p.*, u.name as user_name, m.title as movie_title, 'post' as activity_type
             FROM post p JOIN user u ON p.user_id = u.user_id JOIN movie m ON p.movie_id = m.movie_id
             ORDER BY p.created_at DESC LIMIT 5`
        );
        
        const registrations = await query(
            `SELECT user_id, name, email, registration_date, 'registration' as activity_type
             FROM user ORDER BY registration_date DESC LIMIT 5`
        );
        
        res.json({ success: true, activity: { reviews, posts, registrations } });
    } catch (error) {
        next(error);
    }
};

// Get all movies (admin)
exports.getAllMovies = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        
        const movies = await query(
            `SELECT m.*, GROUP_CONCAT(g.genre_name) as genres
             FROM movie m
             LEFT JOIN movie_genre mg ON m.movie_id = mg.movie_id
             LEFT JOIN genre g ON mg.genre_id = g.genre_id
             GROUP BY m.movie_id ORDER BY m.movie_id DESC LIMIT ${limit} OFFSET ${offset}`
        );
        
        const countResult = await query('SELECT COUNT(*) as total FROM movie');
        
        res.json({
            success: true,
            movies,
            pagination: { page, limit, total: countResult[0].total }
        });
    } catch (error) {
        next(error);
    }
};

// Add movie
exports.addMovie = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { title, synopsis, release_year, poster_url, genres } = req.body;
        
        if (!title || !release_year) {
            return res.status(400).json({ success: false, message: 'Please provide title and release_year' });
        }
        
        const result = await query(
            'INSERT INTO movie (title, synopsis, release_year, poster_url) VALUES (?, ?, ?, ?)',
            [title, synopsis || '', release_year, poster_url || null]
        );
        
        const movieId = result.insertId;
        
        if (genres && genres.length > 0) {
            for (const genreId of genres) {
                await query('INSERT INTO movie_genre (movie_id, genre_id) VALUES (?, ?)', [movieId, genreId]);
            }
        }
        
        await logAdminAction(adminId, 'ADD_MOVIE', 'movie', movieId);
        res.status(201).json({ success: true, message: 'Movie added successfully', movie_id: movieId });
    } catch (error) {
        next(error);
    }
};

// Update movie
exports.updateMovie = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { movieId } = req.params;
        const { title, synopsis, release_year, poster_url, genres } = req.body;
        
        await query(
            `UPDATE movie SET 
             title = COALESCE(?, title), synopsis = COALESCE(?, synopsis),
             release_year = COALESCE(?, release_year), poster_url = COALESCE(?, poster_url)
             WHERE movie_id = ?`,
            [title, synopsis, release_year, poster_url, movieId]
        );
        
        if (genres) {
            await query('DELETE FROM movie_genre WHERE movie_id = ?', [movieId]);
            for (const genreId of genres) {
                await query('INSERT INTO movie_genre (movie_id, genre_id) VALUES (?, ?)', [movieId, genreId]);
            }
        }
        
        await logAdminAction(adminId, 'UPDATE_MOVIE', 'movie', movieId);
        res.json({ success: true, message: 'Movie updated successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete movie
exports.deleteMovie = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { movieId } = req.params;
        
        await query('DELETE FROM movie WHERE movie_id = ?', [movieId]);
        await logAdminAction(adminId, 'DELETE_MOVIE', 'movie', movieId);
        
        res.json({ success: true, message: 'Movie deleted successfully' });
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

// Add genre
exports.addGenre = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { genre_name } = req.body;
        
        const result = await query('INSERT INTO genre (genre_name) VALUES (?)', [genre_name]);
        await logAdminAction(adminId, 'ADD_GENRE', 'genre', result.insertId);
        
        res.status(201).json({ success: true, message: 'Genre added successfully', genre_id: result.insertId });
    } catch (error) {
        next(error);
    }
};

// Update genre
exports.updateGenre = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { genreId } = req.params;
        const { genre_name } = req.body;
        
        await query('UPDATE genre SET genre_name = ? WHERE genre_id = ?', [genre_name, genreId]);
        await logAdminAction(adminId, 'UPDATE_GENRE', 'genre', genreId);
        
        res.json({ success: true, message: 'Genre updated successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete genre
exports.deleteGenre = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { genreId } = req.params;
        
        await query('DELETE FROM genre WHERE genre_id = ?', [genreId]);
        await logAdminAction(adminId, 'DELETE_GENRE', 'genre', genreId);
        
        res.json({ success: true, message: 'Genre deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get all users
exports.getAllUsers = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        
        const users = await query(
            `SELECT u.user_id, u.email, u.name, u.registration_date,
                    (SELECT COUNT(*) FROM review WHERE user_id = u.user_id) as review_count,
                    (SELECT COUNT(*) FROM watchlist WHERE user_id = u.user_id AND status = 'completed') as movies_watched
             FROM user u ORDER BY u.registration_date DESC LIMIT ${limit} OFFSET ${offset}`
        );
        
        const countResult = await query('SELECT COUNT(*) as total FROM user');
        
        res.json({
            success: true,
            users,
            pagination: { page, limit, total: countResult[0].total }
        });
    } catch (error) {
        next(error);
    }
};

// Get user details
exports.getUserDetails = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const users = await query(
            `SELECT u.user_id, u.email, u.name, u.registration_date,
                    (SELECT COUNT(*) FROM review WHERE user_id = u.user_id) as review_count,
                    (SELECT COUNT(*) FROM post WHERE user_id = u.user_id) as post_count,
                    (SELECT COUNT(*) FROM watchlist WHERE user_id = u.user_id AND status = 'completed') as movies_watched
             FROM user u WHERE u.user_id = ?`,
            [userId]
        );
        
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        res.json({ success: true, user: users[0] });
    } catch (error) {
        next(error);
    }
};

// Update user status
exports.updateUserStatus = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { userId } = req.params;
        
        await logAdminAction(adminId, 'UPDATE_USER_STATUS', 'user', userId);
        res.json({ success: true, message: 'User status updated' });
    } catch (error) {
        next(error);
    }
};

// Delete user
exports.deleteUser = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { userId } = req.params;
        
        await query('DELETE FROM user WHERE user_id = ?', [userId]);
        await logAdminAction(adminId, 'DELETE_USER', 'user', userId);
        
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get flagged posts
exports.getFlaggedPosts = async (req, res, next) => {
    try {
        const posts = await query(
            `SELECT p.*, u.name as author_name, m.title as movie_title
             FROM post p JOIN user u ON p.user_id = u.user_id JOIN movie m ON p.movie_id = m.movie_id
             WHERE EXISTS (SELECT 1 FROM restricted_word rw WHERE LOWER(p.content) LIKE CONCAT('%', LOWER(rw.word), '%'))
             ORDER BY p.created_at DESC`
        );
        
        res.json({ success: true, posts });
    } catch (error) {
        next(error);
    }
};

// Delete post
exports.deletePost = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { postId } = req.params;
        
        await query('DELETE FROM post WHERE post_id = ?', [postId]);
        await logAdminAction(adminId, 'DELETE_POST', 'post', postId);
        
        res.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get flagged reviews
exports.getFlaggedReviews = async (req, res, next) => {
    try {
        const reviews = await query(
            `SELECT r.*, u.name as reviewer_name, m.title as movie_title
             FROM review r JOIN user u ON r.user_id = u.user_id JOIN movie m ON r.movie_id = m.movie_id
             WHERE EXISTS (SELECT 1 FROM restricted_word rw WHERE LOWER(r.review_text) LIKE CONCAT('%', LOWER(rw.word), '%'))
             ORDER BY r.created_at DESC`
        );
        
        res.json({ success: true, reviews });
    } catch (error) {
        next(error);
    }
};

// Delete review
exports.deleteReview = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { reviewId } = req.params;
        
        await query('DELETE FROM review WHERE review_id = ?', [reviewId]);
        await logAdminAction(adminId, 'DELETE_REVIEW', 'review', reviewId);
        
        res.json({ success: true, message: 'Review deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete comment
exports.deleteComment = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { commentId } = req.params;
        
        await query('DELETE FROM comment WHERE comment_id = ?', [commentId]);
        await logAdminAction(adminId, 'DELETE_COMMENT', 'comment', commentId);
        
        res.json({ success: true, message: 'Comment deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get restricted words
exports.getRestrictedWords = async (req, res, next) => {
    try {
        const words = await query('SELECT * FROM restricted_word ORDER BY word');
        res.json({ success: true, words });
    } catch (error) {
        next(error);
    }
};

// Add restricted word
exports.addRestrictedWord = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { word } = req.body;
        
        const result = await query('INSERT INTO restricted_word (word) VALUES (?)', [word]);
        await logAdminAction(adminId, 'ADD_RESTRICTED_WORD', 'restricted_word', result.insertId);
        
        res.status(201).json({ success: true, message: 'Restricted word added', word_id: result.insertId });
    } catch (error) {
        next(error);
    }
};

// Delete restricted word
exports.deleteRestrictedWord = async (req, res, next) => {
    try {
        const adminId = req.session.admin.admin_id;
        const { wordId } = req.params;
        
        await query('DELETE FROM restricted_word WHERE word_id = ?', [wordId]);
        await logAdminAction(adminId, 'DELETE_RESTRICTED_WORD', 'restricted_word', wordId);
        
        res.json({ success: true, message: 'Restricted word removed' });
    } catch (error) {
        next(error);
    }
};

// Get top movies report
exports.getTopMoviesReport = async (req, res, next) => {
    try {
        const byViews = await query('SELECT * FROM vw_top_movies_by_views');
        const byRating = await query('SELECT * FROM vw_top_movies_by_rating');
        
        res.json({ success: true, report: { byViews, byRating } });
    } catch (error) {
        next(error);
    }
};

// Get active users report
exports.getActiveUsersReport = async (req, res, next) => {
    try {
        const users = await query('SELECT * FROM vw_most_active_users');
        res.json({ success: true, users });
    } catch (error) {
        next(error);
    }
};

// Get popular forums report
exports.getPopularForumsReport = async (req, res, next) => {
    try {
        const forums = await query('SELECT * FROM vw_popular_forums');
        res.json({ success: true, forums });
    } catch (error) {
        next(error);
    }
};

// Get audit logs
exports.getAuditLogs = async (req, res, next) => {
    try {
        const { page = 1, limit = 50, admin_id, operation } = req.query;
        const offset = (page - 1) * limit;
        
        let sql = 'SELECT * FROM vw_audit_log_summary WHERE 1=1';
        const params = [];
        
        if (admin_id) {
            sql += ' AND admin_id = ?';
            params.push(admin_id);
        }
        
        if (operation) {
            sql += ' AND operation = ?';
            params.push(operation);
        }
        
        sql += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));
        
        const logs = await query(sql, params);
        res.json({ success: true, logs });
    } catch (error) {
        next(error);
    }
};
