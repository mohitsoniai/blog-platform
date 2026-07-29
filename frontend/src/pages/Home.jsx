import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/posts`);
        if (!res.ok) {
          throw new Error('Failed to fetch blog posts');
        }
        const data = await res.json();
        setPosts(data);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Something went wrong while loading posts.');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading posts...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row align-items-center mb-4">
        <div className="col">
          <h1 className="fw-bold mb-1">Latest Stories</h1>
          <p className="text-muted">A space for learning and sharing knowledge.</p>
        </div>
        {user && (
          <div className="col-auto">
            <Link to="/posts/create" className="btn btn-primary">
              + New Post
            </Link>
          </div>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="card text-center p-5 bg-light border-0 rounded-3 shadow-sm">
          <div className="card-body">
            <h2 className="card-title h4 fw-bold">No posts found</h2>
            <p className="card-text text-secondary mb-4">
              Be the first to share your thoughts with the community!
            </p>
            {user ? (
              <Link to="/posts/create" className="btn btn-primary px-4">
                Write Your First Post
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary px-4">
                Log In to Write a Post
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="row">
          {posts.map((post) => (
            <div className="col-md-6 col-lg-4 mb-4" key={post._id}>
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
