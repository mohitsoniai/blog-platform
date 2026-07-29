import express from 'express';
import { getPosts, savePosts, getUsers, getComments, saveComments } from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper to populate author details on a post object
const populatePostAuthor = (post, users) => {
  const authorUser = users.find((u) => u._id === post.author);
  return {
    ...post,
    author: authorUser
      ? { _id: authorUser._id, username: authorUser.username }
      : { _id: post.author, username: 'Unknown' },
  };
};

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
router.get('/', async (req, res) => {
  try {
    const posts = await getPosts();
    const users = await getUsers();

    // Populate each post and sort latest first
    const populatedPosts = posts
      .map((post) => populatePostAuthor(post, users))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(populatedPosts);
  } catch (error) {
    console.error('Get posts error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const posts = await getPosts();
    const post = posts.find((p) => p._id === req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const users = await getUsers();
    const populatedPost = populatePostAuthor(post, users);

    res.json(populatedPost);
  } catch (error) {
    console.error('Get post error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const posts = await getPosts();

    const newPost = {
      _id: Date.now().toString(),
      title: title.trim(),
      content: content.trim(),
      author: req.user._id,
      createdAt: new Date().toISOString(),
    };

    posts.push(newPost);
    await savePosts(posts);

    res.status(201).json({
      ...newPost,
      author: { _id: req.user._id, username: req.user.username },
    });
  } catch (error) {
    console.error('Create post error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const posts = await getPosts();
    const postIndex = posts.findIndex((p) => p._id === req.params.id);

    if (postIndex === -1) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Verify authorship
    if (posts[postIndex].author !== req.user._id) {
      return res.status(403).json({ message: 'User not authorized to edit this post' });
    }

    // Modify post content
    posts[postIndex].title = title.trim();
    posts[postIndex].content = content.trim();
    posts[postIndex].updatedAt = new Date().toISOString();

    await savePosts(posts);

    res.json({
      ...posts[postIndex],
      author: { _id: req.user._id, username: req.user.username },
    });
  } catch (error) {
    console.error('Update post error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const posts = await getPosts();
    const post = posts.find((p) => p._id === req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Verify authorship
    if (post.author !== req.user._id) {
      return res.status(403).json({ message: 'User not authorized to delete this post' });
    }

    // Filter out post
    const filteredPosts = posts.filter((p) => p._id !== req.params.id);
    await savePosts(filteredPosts);

    // Delete associated comments
    const comments = await getComments();
    const filteredComments = comments.filter((c) => c.post !== req.params.id);
    await saveComments(filteredComments);

    res.json({ message: 'Post and associated comments deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
