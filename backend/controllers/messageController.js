// Message Controller
const { query } = require('../config/db');

// Get all conversations for current user
exports.getConversations = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        
        // Simple approach: get all unique conversation partners
        const partnersResult = await query(
            `SELECT DISTINCT 
                IF(sender_id = ?, receiver_id, sender_id) as partner_id
             FROM message 
             WHERE sender_id = ? OR receiver_id = ?`,
            [userId, userId, userId]
        );
        
        if (!partnersResult || partnersResult.length === 0) {
            return res.json({ success: true, conversations: [] });
        }
        
        const conversations = [];
        
        for (const p of partnersResult) {
            // Get partner details
            const userRows = await query(
                'SELECT user_id, name FROM user WHERE user_id = ?', 
                [p.partner_id]
            );
            if (!userRows || userRows.length === 0) continue;
            
            // Get last message
            const lastMsgRows = await query(
                `SELECT content, sent_at FROM message 
                 WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
                 ORDER BY sent_at DESC LIMIT 1`,
                [userId, p.partner_id, p.partner_id, userId]
            );
            
            // Get unread count
            const unreadRows = await query(
                'SELECT COUNT(*) as cnt FROM message WHERE sender_id = ? AND receiver_id = ? AND is_read = 0',
                [p.partner_id, userId]
            );
            
            conversations.push({
                user_id: userRows[0].user_id,
                name: userRows[0].name,
                last_message: lastMsgRows[0]?.content || '',
                last_message_time: lastMsgRows[0]?.sent_at || null,
                unread_count: unreadRows[0]?.cnt || 0
            });
        }
        
        // Sort by last message time descending
        conversations.sort((a, b) => {
            if (!a.last_message_time) return 1;
            if (!b.last_message_time) return -1;
            return new Date(b.last_message_time) - new Date(a.last_message_time);
        });
        
        res.json({ success: true, conversations });
    } catch (error) {
        console.error('getConversations error:', error);
        res.json({ success: true, conversations: [] });
    }
};

// Get messages with a specific user
exports.getConversation = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const otherId = req.params.userId;
        
        const messages = await query(
            `SELECT m.message_id, m.sender_id, m.receiver_id, m.content, m.sent_at, m.is_read,
                    s.name as sender_name, r.name as receiver_name
             FROM message m
             JOIN user s ON m.sender_id = s.user_id
             JOIN user r ON m.receiver_id = r.user_id
             WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
             ORDER BY m.sent_at ASC`,
            [userId, otherId, otherId, userId]
        );
        
        // Mark as read
        await query(
            'UPDATE message SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?',
            [userId, otherId]
        );
        
        res.json({ success: true, messages: messages || [] });
    } catch (error) {
        console.error('getConversation error:', error);
        res.json({ success: true, messages: [] });
    }
};

// Send a message
exports.sendMessage = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { receiver_id, content } = req.body;
        
        console.log('📨 sendMessage called:', { sender: userId, receiver_id, content: content?.substring(0, 50) });
        
        if (!receiver_id) {
            console.log('❌ Missing receiver_id');
            return res.status(400).json({ success: false, message: 'receiver_id is required' });
        }
        
        if (!content || content.trim() === '') {
            console.log('❌ Missing content');
            return res.status(400).json({ success: false, message: 'Message content is required' });
        }
        
        // Parse receiver_id as integer
        const receiverIdInt = parseInt(receiver_id);
        if (isNaN(receiverIdInt)) {
            console.log('❌ Invalid receiver_id:', receiver_id);
            return res.status(400).json({ success: false, message: 'Invalid receiver_id' });
        }
        
        // Check if receiver exists
        const receiverCheck = await query('SELECT user_id, name FROM user WHERE user_id = ?', [receiverIdInt]);
        if (!receiverCheck || receiverCheck.length === 0) {
            console.log('❌ Receiver not found:', receiverIdInt);
            return res.status(404).json({ success: false, message: 'Receiver not found' });
        }
        
        console.log('✅ Sending message from', userId, 'to', receiverIdInt);
        
        // Insert message directly
        const result = await query(
            'INSERT INTO message (sender_id, receiver_id, content, sent_at, is_read) VALUES (?, ?, ?, NOW(), 0)',
            [userId, receiverIdInt, content.trim()]
        );
        
        console.log('✅ Message sent successfully, ID:', result.insertId);
        res.status(201).json({ success: true, message: 'Message sent', message_id: result.insertId });
    } catch (error) {
        console.error('❌ sendMessage error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Mark message as read
exports.markAsRead = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { messageId } = req.params;
        await query('UPDATE message SET is_read = 1 WHERE message_id = ? AND receiver_id = ?', [messageId, userId]);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: true });
    }
};

// Mark all messages from a user as read
exports.markAllAsRead = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const senderId = req.params.userId;
        await query('UPDATE message SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?', [userId, senderId]);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: true });
    }
};

// Get unread count
exports.getUnreadCount = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const result = await query('SELECT COUNT(*) as count FROM message WHERE receiver_id = ? AND is_read = 0', [userId]);
        res.json({ success: true, count: result[0]?.count || 0 });
    } catch (error) {
        res.json({ success: true, count: 0 });
    }
};

// Delete message
exports.deleteMessage = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { messageId } = req.params;
        await query('DELETE FROM message WHERE message_id = ? AND sender_id = ?', [messageId, userId]);
        res.json({ success: true });
    } catch (error) {
        res.json({ success: true });
    }
};
