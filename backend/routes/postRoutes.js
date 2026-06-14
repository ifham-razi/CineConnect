// Post Routes

const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', postController.getRecentPosts);
router.get('/:postId', postController.getPostById);
router.post('/', isAuthenticated, postController.createPost);
router.put('/:postId', isAuthenticated, postController.updatePost);
router.delete('/:postId', isAuthenticated, postController.deletePost);
router.get('/:postId/comments', postController.getComments);
router.post('/:postId/comments', isAuthenticated, postController.addComment);
router.delete('/comments/:commentId', isAuthenticated, postController.deleteComment);
router.post('/:postId/like', isAuthenticated, postController.likePost);
router.delete('/:postId/like', isAuthenticated, postController.unlikePost);
router.get('/user/:userId', postController.getUserPosts);

module.exports = router;
