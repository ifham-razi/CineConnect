// Post Controller

const { query, callProcedure } = require('../config/db');

// Get recent posts
exports.getRecentPosts = async (req, res, next) => {
    try {
        const { movie_id } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        
        let sql = `
            SELECT p.*, u.name as author_name, m.title as movie_title,
                   (SELECT COUNT(*) FROM comment WHERE post_id = p.post_id) as comment_count,
                   (SELECT COUNT(*) FROM post_like WHERE post_id = p.post_id) as like_count
            FROM post p
            JOIN user u ON p.user_id = u.user_id
            JOIN movie m ON p.movie_id = m.movie_id
        `;
        
        const params = [];
        
        if (movie_id) {
            sql += ' WHERE p.movie_id = ?';
            params.push(movie_id);
        }
        
        sql += ` ORDER BY p.created_at DESC LIMIT ${limit} OFFSET ${offset}`;
        
        const posts = await query(sql, params);
        res.json({ success: true, posts });
    } catch (error) {
        next(error);
    }
};

// Get post by ID with comments
exports.getPostById = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const userId = req.session?.user?.user_id;
        
        const posts = await query(
            `SELECT p.*, u.name as author_name, m.title as movie_title,
                    (SELECT COUNT(*) FROM comment WHERE post_id = p.post_id) as comment_count,
                    (SELECT COUNT(*) FROM post_like WHERE post_id = p.post_id) as like_count
             FROM post p
             JOIN user u ON p.user_id = u.user_id
             JOIN movie m ON p.movie_id = m.movie_id
             WHERE p.post_id = ?`,
            [postId]
        );
        
        if (posts.length === 0) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }
        
        let hasLiked = false;
        if (userId) {
            const likes = await query('SELECT * FROM post_like WHERE post_id = ? AND user_id = ?', [postId, userId]);
            hasLiked = likes.length > 0;
        }
        
        const comments = await query(
            `SELECT c.*, u.name as author_name
             FROM comment c JOIN user u ON c.user_id = u.user_id
             WHERE c.post_id = ? ORDER BY c.created_at ASC`,
            [postId]
        );
        
        res.json({ success: true, post: { ...posts[0], hasLiked }, comments });
    } catch (error) {
        next(error);
    }
};

// Create new post
exports.createPost = async (req, res, next) => {
    try {
        // Check if user is authenticated
        if (!req.session || !req.session.user) {
            return res.status(401).json({ success: false, message: 'Please login to create a post' });
        }
        
        const userId = req.session.user.user_id;
        const { movie_id, content } = req.body;
        
        if (!movie_id || !content) {
            return res.status(400).json({ success: false, message: 'Please provide movie_id and content' });
        }
        
        // Parse movie_id as integer
        const movieIdInt = parseInt(movie_id);
        if (isNaN(movieIdInt)) {
            return res.status(400).json({ success: false, message: 'Invalid movie_id' });
        }
        
        // Check for restricted words
        const restrictedWords = await query('SELECT word FROM restricted_word');
        const contentLower = content.toLowerCase();
        for (const row of restrictedWords) {
            if (contentLower.includes(row.word.toLowerCase())) {
                return res.status(400).json({ success: false, message: 'Post contains restricted content' });
            }
        }
        
        // Check if movie exists
        const movieCheck = await query('SELECT movie_id FROM movie WHERE movie_id = ?', [movieIdInt]);
        if (movieCheck.length === 0) {
            return res.status(400).json({ success: false, message: 'Movie not found' });
        }
        
        // Insert the post directly
        const result = await query(
            'INSERT INTO post (user_id, movie_id, content, created_at) VALUES (?, ?, ?, NOW())',
            [userId, movieIdInt, content]
        );
        
        res.status(201).json({ 
            success: true, 
            message: 'Post created successfully', 
            post_id: result.insertId 
        });
    } catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to create post' });
    }
};

// Update post
exports.updatePost = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { postId } = req.params;
        const { content } = req.body;
        
        const posts = await query('SELECT * FROM post WHERE post_id = ? AND user_id = ?', [postId, userId]);
        
        if (posts.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only edit your own posts' });
        }
        
        await query('UPDATE post SET content = ? WHERE post_id = ?', [content, postId]);
        res.json({ success: true, message: 'Post updated successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete post
exports.deletePost = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { postId } = req.params;
        
        const posts = await query('SELECT * FROM post WHERE post_id = ? AND user_id = ?', [postId, userId]);
        
        if (posts.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only delete your own posts' });
        }
        
        await query('DELETE FROM post WHERE post_id = ?', [postId]);
        res.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get post comments
exports.getComments = async (req, res, next) => {
    try {
        const { postId } = req.params;
        
        const comments = await query(
            `SELECT c.*, u.name as author_name
             FROM comment c JOIN user u ON c.user_id = u.user_id
             WHERE c.post_id = ? ORDER BY c.created_at ASC`,
            [postId]
        );
        
        res.json({ success: true, comments });
    } catch (error) {
        next(error);
    }
};

// Add comment
exports.addComment = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { postId } = req.params;
        const { content } = req.body;
        
        if (!content) {
            return res.status(400).json({ success: false, message: 'Please provide comment content' });
        }
        
        const result = await query('INSERT INTO comment (post_id, user_id, content) VALUES (?, ?, ?)', [postId, userId, content]);
        res.status(201).json({ success: true, message: 'Comment added successfully', comment_id: result.insertId });
    } catch (error) {
        next(error);
    }
};

// Delete comment
exports.deleteComment = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { commentId } = req.params;
        
        const comments = await query('SELECT * FROM comment WHERE comment_id = ? AND user_id = ?', [commentId, userId]);
        
        if (comments.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only delete your own comments' });
        }
        
        await query('DELETE FROM comment WHERE comment_id = ?', [commentId]);
        res.json({ success: true, message: 'Comment deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Like post
exports.likePost = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { postId } = req.params;
        
        const existing = await query('SELECT * FROM post_like WHERE user_id = ? AND post_id = ?', [userId, postId]);
        
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'You have already liked this post' });
        }
        
        await query('INSERT INTO post_like (user_id, post_id) VALUES (?, ?)', [userId, postId]);
        res.json({ success: true, message: 'Post liked' });
    } catch (error) {
        next(error);
    }
};

// Unlike post
exports.unlikePost = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { postId } = req.params;
        
        await query('DELETE FROM post_like WHERE user_id = ? AND post_id = ?', [userId, postId]);
        res.json({ success: true, message: 'Post unliked' });
    } catch (error) {
        next(error);
    }
};

// Get user's posts
exports.getUserPosts = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const posts = await query(
            `SELECT p.*, m.title as movie_title,
                    (SELECT COUNT(*) FROM comment WHERE post_id = p.post_id) as comment_count,
                    (SELECT COUNT(*) FROM post_like WHERE post_id = p.post_id) as like_count
             FROM post p JOIN movie m ON p.movie_id = m.movie_id
             WHERE p.user_id = ? ORDER BY p.created_at DESC`,
            [userId]
        );
        
        res.json({ success: true, posts });
    } catch (error) {
        next(error);
    }
};
