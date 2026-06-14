// Friend Controller

const { query, callProcedure } = require('../config/db');

// Get user's friends
exports.getFriends = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        
        const friends = await query(
            `SELECT 
                CASE WHEN f.user1_id = ? THEN u2.user_id ELSE u1.user_id END as user_id,
                CASE WHEN f.user1_id = ? THEN u2.name ELSE u1.name END as name,
                f.created_at as friends_since
             FROM friendship f
             JOIN user u1 ON f.user1_id = u1.user_id
             JOIN user u2 ON f.user2_id = u2.user_id
             WHERE (f.user1_id = ? OR f.user2_id = ?) AND f.status = 'accepted'`,
            [userId, userId, userId, userId]
        );
        
        res.json({ success: true, friends });
    } catch (error) {
        next(error);
    }
};

// Get pending friend requests
exports.getPendingRequests = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        
        const requests = await query(
            `SELECT u.user_id, u.name, f.created_at as request_date
             FROM friendship f
             JOIN user u ON f.user1_id = u.user_id
             WHERE f.user2_id = ? AND f.status = 'pending'
             UNION
             SELECT u.user_id, u.name, f.created_at as request_date
             FROM friendship f
             JOIN user u ON f.user2_id = u.user_id
             WHERE f.user1_id = ? AND f.status = 'pending' AND f.user1_id > ?`,
            [userId, userId, userId]
        );
        
        res.json({ success: true, requests });
    } catch (error) {
        next(error);
    }
};

// Get sent friend requests
exports.getSentRequests = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        
        const requests = await query(
            `SELECT 
                CASE WHEN f.user1_id = ? THEN u2.user_id ELSE u1.user_id END as user_id,
                CASE WHEN f.user1_id = ? THEN u2.name ELSE u1.name END as name,
                f.created_at as request_date
             FROM friendship f
             JOIN user u1 ON f.user1_id = u1.user_id
             JOIN user u2 ON f.user2_id = u2.user_id
             WHERE ((f.user1_id = ? AND f.user1_id < f.user2_id) OR (f.user2_id = ? AND f.user2_id < f.user1_id))
               AND f.status = 'pending'`,
            [userId, userId, userId, userId]
        );
        
        res.json({ success: true, requests });
    } catch (error) {
        next(error);
    }
};

// Send friend request
exports.sendFriendRequest = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { userId: receiverId } = req.params;
        
        await callProcedure('sp_send_friend_request', [userId, parseInt(receiverId)]);
        res.json({ success: true, message: 'Friend request sent' });
    } catch (error) {
        if (error.message.includes('yourself')) {
            return res.status(400).json({ success: false, message: 'Cannot send friend request to yourself' });
        }
        if (error.message.includes('already exists')) {
            return res.status(409).json({ success: false, message: 'Friend request already exists' });
        }
        next(error);
    }
};

// Accept friend request
exports.acceptFriendRequest = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { userId: friendId } = req.params;
        
        await callProcedure('sp_respond_friend_request', [userId, parseInt(friendId), 'accepted']);
        res.json({ success: true, message: 'Friend request accepted' });
    } catch (error) {
        if (error.message.includes('No pending')) {
            return res.status(404).json({ success: false, message: 'No pending friend request found' });
        }
        next(error);
    }
};

// Decline friend request
exports.declineFriendRequest = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { userId: friendId } = req.params;
        
        await callProcedure('sp_respond_friend_request', [userId, parseInt(friendId), 'declined']);
        res.json({ success: true, message: 'Friend request declined' });
    } catch (error) {
        next(error);
    }
};

// Cancel sent friend request
exports.cancelFriendRequest = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { userId: friendId } = req.params;
        
        const smallerId = Math.min(userId, parseInt(friendId));
        const largerId = Math.max(userId, parseInt(friendId));
        
        await query(
            `DELETE FROM friendship WHERE user1_id = ? AND user2_id = ? AND status = 'pending'`,
            [smallerId, largerId]
        );
        
        res.json({ success: true, message: 'Friend request cancelled' });
    } catch (error) {
        next(error);
    }
};

// Remove friend
exports.removeFriend = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { friendId } = req.params;
        
        const smallerId = Math.min(userId, parseInt(friendId));
        const largerId = Math.max(userId, parseInt(friendId));
        
        await query('DELETE FROM friendship WHERE user1_id = ? AND user2_id = ?', [smallerId, largerId]);
        res.json({ success: true, message: 'Friend removed' });
    } catch (error) {
        next(error);
    }
};

// Check friendship status
exports.checkFriendshipStatus = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { userId: otherUserId } = req.params;
        
        const smallerId = Math.min(userId, parseInt(otherUserId));
        const largerId = Math.max(userId, parseInt(otherUserId));
        
        const friendships = await query(
            'SELECT status FROM friendship WHERE user1_id = ? AND user2_id = ?',
            [smallerId, largerId]
        );
        
        let status = 'none';
        if (friendships.length > 0) {
            status = friendships[0].status;
        }
        
        res.json({ success: true, status });
    } catch (error) {
        next(error);
    }
};

// Get friend-based movie recommendations
exports.getFriendRecommendations = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const recommendations = await callProcedure('sp_get_friend_recommendations', [userId]);
        res.json({ success: true, recommendations });
    } catch (error) {
        next(error);
    }
};
