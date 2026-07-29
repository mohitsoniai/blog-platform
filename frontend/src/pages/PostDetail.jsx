import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [error, setError] = useState('');
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    const fetchPostAndComments = async () => {
      try {
        // Fetch post detail
        const postRes = await fetch(`${API_URL}/posts/${id}`);
        if (!postRes.ok) {
          throw new Error('Post not found');
        }
        const postData = await postRes.json();
        setPost(postData);

        // Fetch comments
        const commentsRes = await fetch(`${API_URL}/comments/post/${id}`);
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          setComments(commentsData);
        }
      } catch (err) {
        console.error(err);
        setError(err.message || 'Error loading post details.');
      } finally {
        setLoading(false);
      }
    };

    fetchPostAndComments();
  }, [id]);

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This will delete all comments associated with it as well.')) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/posts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete post');
      }

      navigate('/');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error deleting post.');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    setCommentError('');

    if (!newComment.trim()) {
      setCommentError('Comment cannot be empty');
      return;
    }

    try {
      setCommentLoading(true);
      const res = await fetch(`${API_URL}/comments/post/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newComment })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to add comment');
      }

      // Add new comment to list and clear input
      setComments([...comments, data]);
      setNewComment('');
    } catch (err) {
      console.error(err);
      setCommentError(err.message || 'Error posting comment.');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete comment');
      }

      // Remove from list in state
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error deleting comment.');
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading post details...</span>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="alert alert-danger my-4" role="alert">
        {error || 'Post not found.'}
        <div className="mt-3">
          <Link to="/" className="btn btn-outline-danger btn-sm">&larr; Back to Home</Link>
        </div>
      </div>
    );
  }

  const isAuthor = user && post.author && user._id === post.author._id;

  return (
    <div className="container my-4">
      {/* Blog Post Details */}
      <article className="mb-5">
        <header className="mb-4">
          <h1 className="fw-bold text-dark mb-2">{post.title}</h1>
          <div className="text-muted small mb-3">
            By <strong className="text-secondary">{post.author?.username || 'Unknown'}</strong> on {formatDate(post.createdAt)}
          </div>
          {isAuthor && (
            <div className="d-flex gap-2">
              <Link to={`/posts/${post._id}/edit`} className="btn btn-outline-secondary btn-sm px-3">
                Edit Post
              </Link>
              <button onClick={handleDeletePost} className="btn btn-outline-danger btn-sm px-3">
                Delete Post
              </button>
            </div>
          )}
        </header>
        <hr />
        <div className="post-content my-4 text-dark" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.7', fontSize: '1.1rem' }}>
          {post.content}
        </div>
      </article>

      <hr className="my-5" />

      {/* Comments Section */}
      <section className="comments-section mb-5">
        <h3 className="fw-bold mb-4">Comments ({comments.length})</h3>

        {/* Comment Input */}
        {user ? (
          <form onSubmit={handleAddComment} className="mb-4">
            <div className="card shadow-sm border-0">
              <div className="card-body p-3">
                <h5 className="card-title h6 mb-3 text-muted">Join the discussion as <strong>{user.username}</strong></h5>
                {commentError && (
                  <div className="alert alert-danger py-2" role="alert">
                    {commentError}
                  </div>
                )}
                <div className="mb-3">
                  <textarea
                    rows="3"
                    className="form-control"
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    required
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm px-4"
                  disabled={commentLoading}
                >
                  {commentLoading ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="alert alert-info py-3 mb-4" role="alert">
            Please <Link to="/login" className="alert-link fw-bold">Log in</Link> or <Link to="/register" className="alert-link fw-bold">Register</Link> to share your thoughts on this story.
          </div>
        )}

        {/* Comments List */}
        {comments.length === 0 ? (
          <p className="text-muted italic">No comments yet. Be the first to comment!</p>
        ) : (
          <div className="comments-list">
            {comments.map((comment) => {
              const isCommentAuthor = user && comment.author && user._id === comment.author._id;
              return (
                <div className="card mb-3 border-0 bg-light shadow-sm" key={comment._id}>
                  <div className="card-body py-3 px-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="small">
                        <strong className="text-dark me-2">{comment.author?.username || 'Unknown'}</strong>
                        <span className="text-muted">{formatDate(comment.createdAt)}</span>
                      </div>
                      {isCommentAuthor && (
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="btn btn-link text-danger text-decoration-none btn-sm p-0 fw-semibold"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="card-text text-dark mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                      {comment.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div>
        <Link to="/" className="btn btn-link p-0 text-decoration-none">&larr; Back to all stories</Link>
      </div>
    </div>
  );
};

export default PostDetail;
