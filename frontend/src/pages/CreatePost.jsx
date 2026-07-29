import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, token } = useAuth();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic Validation
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    if (title.length > 100) {
      setError('Title cannot exceed 100 characters');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to create post');
      }

      // Navigate to the newly created post detail page
      navigate(`/posts/${data._id}`);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred while saving post.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="row justify-content-center my-4">
      <div className="col-md-9 col-lg-8">
        <div className="card shadow-sm border-0 rounded-3">
          <div className="card-body p-4 p-md-5">
            <h2 className="fw-bold mb-4">Write a New Story</h2>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label fw-semibold">Title</label>
                <input
                  type="text"
                  className="form-control form-control-lg"
                  id="title"
                  placeholder="Enter an engaging title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength="100"
                  required
                />
                <div className="form-text text-end">{title.length}/100</div>
              </div>

              <div className="mb-4">
                <label htmlFor="content" className="form-label fw-semibold">Story Content</label>
                <textarea
                  className="form-control"
                  id="content"
                  rows="12"
                  placeholder="Share your thoughts, experiences, or guides..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <Link to="/" className="btn btn-outline-secondary px-4">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary px-4"
                  disabled={loading}
                >
                  {loading ? 'Publishing...' : 'Publish Story'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
