// Event Controller

const { query, callProcedure } = require('../config/db');

// Get upcoming events
exports.getUpcomingEvents = async (req, res, next) => {
    try {
        const events = await query('SELECT * FROM vw_upcoming_events');
        res.json({ success: true, events });
    } catch (error) {
        next(error);
    }
};

// Get event by ID
exports.getEventById = async (req, res, next) => {
    try {
        const { eventId } = req.params;
        
        const events = await query(
            `SELECT e.*, u.name as host_name, m.title as movie_title, m.poster_url,
                    (SELECT COUNT(*) FROM event_participant WHERE event_id = e.event_id) as participant_count
             FROM event e
             JOIN user u ON e.host_id = u.user_id
             JOIN movie m ON e.movie_id = m.movie_id
             WHERE e.event_id = ?`,
            [eventId]
        );
        
        if (events.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        
        res.json({ success: true, event: events[0] });
    } catch (error) {
        next(error);
    }
};

// Create new event
exports.createEvent = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { movie_id, title, description, scheduled_time, capacity } = req.body;
        
        if (!movie_id || !title || !scheduled_time || !capacity) {
            return res.status(400).json({
                success: false,
                message: 'Please provide movie_id, title, scheduled_time, and capacity'
            });
        }
        
        const result = await callProcedure('sp_create_event', [
            userId, movie_id, title, description || '', scheduled_time, capacity
        ]);
        
        res.status(201).json({ success: true, message: 'Event created successfully', event_id: result.event_id });
    } catch (error) {
        if (error.message.includes('already have an event')) {
            return res.status(409).json({ success: false, message: 'You already have an event scheduled at this time' });
        }
        next(error);
    }
};

// Update event
exports.updateEvent = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { eventId } = req.params;
        const { title, description, scheduled_time, capacity } = req.body;
        
        const events = await query('SELECT * FROM event WHERE event_id = ? AND host_id = ?', [eventId, userId]);
        
        if (events.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only edit your own events' });
        }
        
        await query(
            `UPDATE event SET 
             title = COALESCE(?, title), description = COALESCE(?, description),
             scheduled_time = COALESCE(?, scheduled_time), capacity = COALESCE(?, capacity)
             WHERE event_id = ?`,
            [title, description, scheduled_time, capacity, eventId]
        );
        
        res.json({ success: true, message: 'Event updated successfully' });
    } catch (error) {
        next(error);
    }
};

// Delete event
exports.deleteEvent = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { eventId } = req.params;
        
        const events = await query('SELECT * FROM event WHERE event_id = ? AND host_id = ?', [eventId, userId]);
        
        if (events.length === 0) {
            return res.status(403).json({ success: false, message: 'You can only delete your own events' });
        }
        
        await query('DELETE FROM event WHERE event_id = ?', [eventId]);
        res.json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Join event
exports.joinEvent = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { eventId } = req.params;
        
        await callProcedure('sp_join_event', [userId, eventId]);
        res.json({ success: true, message: 'Successfully joined event' });
    } catch (error) {
        if (error.message.includes('full capacity')) {
            return res.status(409).json({ success: false, message: 'Event is at full capacity' });
        }
        if (error.message.includes('already have an event')) {
            return res.status(409).json({ success: false, message: 'You already have an event at this time' });
        }
        next(error);
    }
};

// Leave event
exports.leaveEvent = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { eventId } = req.params;
        
        await query('DELETE FROM event_participant WHERE event_id = ? AND user_id = ?', [eventId, userId]);
        res.json({ success: true, message: 'Successfully left event' });
    } catch (error) {
        next(error);
    }
};

// Get event participants
exports.getParticipants = async (req, res, next) => {
    try {
        const { eventId } = req.params;
        
        const participants = await query(
            `SELECT u.user_id, u.name, ep.joined_at
             FROM event_participant ep
             JOIN user u ON ep.user_id = u.user_id
             WHERE ep.event_id = ?
             ORDER BY ep.joined_at ASC`,
            [eventId]
        );
        
        res.json({ success: true, participants });
    } catch (error) {
        next(error);
    }
};

// Get user's hosting events
exports.getUserHostingEvents = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const events = await query(
            `SELECT e.*, m.title as movie_title, m.poster_url,
                    (SELECT COUNT(*) FROM event_participant WHERE event_id = e.event_id) as participant_count
             FROM event e
             JOIN movie m ON e.movie_id = m.movie_id
             WHERE e.host_id = ?
             ORDER BY e.scheduled_time ASC`,
            [userId]
        );
        
        res.json({ success: true, events });
    } catch (error) {
        next(error);
    }
};

// Get user's attending events
exports.getUserAttendingEvents = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const events = await query(
            `SELECT e.*, m.title as movie_title, m.poster_url, u.name as host_name,
                    (SELECT COUNT(*) FROM event_participant WHERE event_id = e.event_id) as participant_count
             FROM event e
             JOIN movie m ON e.movie_id = m.movie_id
             JOIN user u ON e.host_id = u.user_id
             JOIN event_participant ep ON e.event_id = ep.event_id
             WHERE ep.user_id = ?
             ORDER BY e.scheduled_time ASC`,
            [userId]
        );
        
        res.json({ success: true, events });
    } catch (error) {
        next(error);
    }
};

// Complete event
exports.completeEvent = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const { eventId } = req.params;
        
        const events = await query('SELECT * FROM event WHERE event_id = ? AND host_id = ?', [eventId, userId]);
        
        if (events.length === 0) {
            return res.status(403).json({ success: false, message: 'Only the host can complete an event' });
        }
        
        await callProcedure('sp_complete_event', [eventId]);
        res.json({ success: true, message: 'Event completed, participants watchlists updated' });
    } catch (error) {
        next(error);
    }
};

// Get past events
exports.getPastEvents = async (req, res, next) => {
    try {
        const events = await query('SELECT * FROM vw_past_events LIMIT 50');
        res.json({ success: true, events });
    } catch (error) {
        next(error);
    }
};

// Get user's event history
exports.getUserEventHistory = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const events = await query('SELECT * FROM vw_user_event_history WHERE user_id = ?', [userId]);
        res.json({ success: true, events });
    } catch (error) {
        next(error);
    }
};
