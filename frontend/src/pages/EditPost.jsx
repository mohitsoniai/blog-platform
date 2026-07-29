import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Fetch post details first
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`${API_URL}/posts/${id}`);
        if (!res.ok) {
          throw new Error('Post not found');
        }
        const data = await res.json();

        // Check if the current user is authorized to edit this post
        if (!user || data.author?._id !== user._id) {
          setError('You are not authorized to edit this post.');
          setLoading(false);
          // Redirect unauthorized users after a short delay
          setTimeout(() => {
            navigate('/');
          }, 3000);
          return;
        }

        setTitle(data.title);
        setContent(data.content);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Error occurred while loading post.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPost();
    } else {
      // Redirect if not logged in
      navigate('/login');
    }
  }, [id, user, navigate]);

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
      setSaving(true);
      const res = await fetch(`${API_URL}/posts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update post');
      }

      // Navigate back to the post detail page
      navigate(`/posts/${id}`);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading post for editing...</span>
        </div>
      </div>
    );
  }

  if (error && !title) {
    return (
      <div className="alert alert-danger my-4" role="alert">
        {error}
        <div className="mt-3">
          <Link to="/" className="btn btn-outline-danger btn-sm">&larr; Go to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="row justify-content-center my-4">
      <div className="col-md-9 col-lg-8">
        <div className="card shadow-sm border-0 rounded-3">
          <div className="card-body p-4 p-md-5">
            <h2 className="fw-bold mb-4">Edit Story</h2>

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
                  placeholder="Enter title"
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
                  placeholder="Update your story details..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="d-flex justify-content-end gap-2">
                <Link to={`/posts/${id}`} className="btn btn-outline-secondary px-4">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary px-4"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditPost;
