// User Controller

const { query, callProcedure } = require('../config/db');
const bcrypt = require('bcryptjs');

// Get user profile
exports.getProfile = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        
        const users = await query(
            'SELECT user_id, email, name, registration_date FROM user WHERE user_id = ?',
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

// Get user by ID
exports.getUserById = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const users = await query(
            'SELECT user_id, name, registration_date FROM user WHERE user_id = ?',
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

// Update user profile
exports.updateProfile = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { name, email, password } = req.body;
        
        let updateQuery = 'UPDATE user SET ';
        const params = [];
        const updates = [];
        
        if (name) {
            updates.push('name = ?');
            params.push(name);
        }
        if (email) {
            updates.push('email = ?');
            params.push(email);
        }
        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            updates.push('password = ?');
            params.push(hashedPassword);
        }
        
        if (updates.length === 0) {
            return res.status(400).json({ success: false, message: 'No fields to update' });
        }
        
        updateQuery += updates.join(', ') + ' WHERE user_id = ?';
        params.push(userId);
        
        await query(updateQuery, params);
        
        if (name) req.session.user.name = name;
        if (email) req.session.user.email = email;
        
        res.json({ success: true, message: 'Profile updated successfully', user: req.session.user });
    } catch (error) {
        next(error);
    }
};

// Get user stats
exports.getUserStats = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const stats = await callProcedure('sp_get_user_stats', [userId]);
        res.json({ success: true, stats: stats[0] || {} });
    } catch (error) {
        next(error);
    }
};

// Get user watchlist
exports.getWatchlist = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { status } = req.query;
        
        let sql = `
            SELECT w.*, m.title, m.poster_url, m.release_year, m.average_rating
            FROM watchlist w
            JOIN movie m ON w.movie_id = m.movie_id
            WHERE w.user_id = ?
        `;
        const params = [userId];
        
        if (status) {
            sql += ' AND w.status = ?';
            params.push(status);
        }
        
        sql += ' ORDER BY w.last_updated DESC';
        
        const watchlist = await query(sql, params);
        res.json({ success: true, watchlist });
    } catch (error) {
        next(error);
    }
};

// Add to watchlist
exports.addToWatchlist = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { movie_id, status = 'to-watch' } = req.body;
        
        await callProcedure('sp_update_watchlist', [userId, movie_id, status]);
        res.json({ success: true, message: 'Added to watchlist' });
    } catch (error) {
        next(error);
    }
};

// Update watchlist status
exports.updateWatchlistStatus = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { movieId } = req.params;
        const { status } = req.body;
        
        await callProcedure('sp_update_watchlist', [userId, movieId, status]);
        res.json({ success: true, message: 'Watchlist updated' });
    } catch (error) {
        next(error);
    }
};

// Remove from watchlist
exports.removeFromWatchlist = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { movieId } = req.params;
        
        await query('DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
        res.json({ success: true, message: 'Removed from watchlist' });
    } catch (error) {
        next(error);
    }
};

// Get notifications
exports.getNotifications = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        
        const notifications = await query(
            'SELECT * FROM notification WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [userId]
        );
        
        res.json({ success: true, notifications });
    } catch (error) {
        next(error);
    }
};

// Mark notification as seen
exports.markNotificationSeen = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { notificationId } = req.params;
        
        await query(
            'UPDATE notification SET is_seen = TRUE WHERE notification_id = ? AND user_id = ?',
            [notificationId, userId]
        );
        
        res.json({ success: true, message: 'Notification marked as seen' });
    } catch (error) {
        next(error);
    }
};

// Mark all notifications as seen
exports.markAllNotificationsSeen = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        await query('UPDATE notification SET is_seen = TRUE WHERE user_id = ?', [userId]);
        res.json({ success: true, message: 'All notifications marked as seen' });
    } catch (error) {
        next(error);
    }
};

// Get recommendations
exports.getRecommendations = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const recommendations = await callProcedure('sp_get_recommendations', [userId]);
        res.json({ success: true, recommendations });
    } catch (error) {
        next(error);
    }
};

// Search users
exports.searchUsers = async (req, res, next) => {
    try {
        const { query: searchQuery } = req.params;
        
        const users = await query(
            'SELECT user_id, name, registration_date FROM user WHERE name LIKE ? LIMIT 20',
            [`%${searchQuery}%`]
        );
        
        res.json({ success: true, users });
    } catch (error) {
        next(error);
    }
};
