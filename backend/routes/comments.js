import express from 'express';
import { getComments, saveComments, getUsers, getPosts } from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper to populate author details on a comment object
const populateCommentAuthor = (comment, users) => {
  const authorUser = users.find((u) => u._id === comment.author);
  return {
    ...comment,
    author: authorUser
      ? { _id: authorUser._id, username: authorUser.username }
      : { _id: comment.author, username: 'Unknown' },
  };
};

// @desc    Get comments for a specific post
// @route   GET /api/comments/post/:postId
// @access  Public
router.get('/post/:postId', async (req, res) => {
  try {
    const comments = await getComments();
    const users = await getUsers();

    // Filter comments for the post, populate details, and sort by oldest first (chronological order)
    const postComments = comments
      .filter((c) => c.post === req.params.postId)
      .map((c) => populateCommentAuthor(c, users))
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    res.json(postComments);
  } catch (error) {
    console.error('Get comments error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create a comment on a post
// @route   POST /api/comments/post/:postId
// @access  Private
router.post('/post/:postId', protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    // Verify if post exists
    const posts = await getPosts();
    const post = posts.find((p) => p._id === req.params.postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comments = await getComments();

    const newComment = {
      _id: Date.now().toString(),
      content: content.trim(),
      author: req.user._id,
      post: req.params.postId,
      createdAt: new Date().toISOString(),
    };

    comments.push(newComment);
    await saveComments(comments);

    res.status(201).json({
      ...newComment,
      author: { _id: req.user._id, username: req.user.username },
    });
  } catch (error) {
    console.error('Create comment error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const comments = await getComments();
    const comment = comments.find((c) => c._id === req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Verify ownership
    if (comment.author !== req.user._id) {
      return res.status(403).json({ message: 'User not authorized to delete this comment' });
    }

    const filteredComments = comments.filter((c) => c._id !== req.params.id);
    await saveComments(filteredComments);

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
