// Event Routes

const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', eventController.getUpcomingEvents);
router.get('/history/all', eventController.getPastEvents);
router.get('/history/user/:userId', eventController.getUserEventHistory);
router.get('/:eventId', eventController.getEventById);
router.post('/', isAuthenticated, eventController.createEvent);
router.put('/:eventId', isAuthenticated, eventController.updateEvent);
router.delete('/:eventId', isAuthenticated, eventController.deleteEvent);
router.post('/:eventId/join', isAuthenticated, eventController.joinEvent);
router.delete('/:eventId/leave', isAuthenticated, eventController.leaveEvent);
router.get('/:eventId/participants', eventController.getParticipants);
router.get('/user/:userId/hosting', eventController.getUserHostingEvents);
router.get('/user/:userId/attending', eventController.getUserAttendingEvents);
router.post('/:eventId/complete', isAuthenticated, eventController.completeEvent);

module.exports = router;
