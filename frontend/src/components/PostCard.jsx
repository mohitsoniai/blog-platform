import React from 'react';
import { Link } from 'react-router-dom';

const PostCard = ({ post }) => {
  // Format the ISO date string into a readable format
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Helper to truncate long content for preview
  const truncateContent = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="card mb-4 shadow-sm h-100">
      <div className="card-body d-flex flex-column">
        <h3 className="card-title h5 fw-bold text-dark">
          <Link to={`/posts/${post._id}`} className="text-decoration-none text-dark hover-primary">
            {post.title}
          </Link>
        </h3>
        <h6 className="card-subtitle mb-2 text-muted small">
          By <strong className="text-secondary">{post.author?.username || 'Unknown'}</strong> on {formatDate(post.createdAt)}
        </h6>
        <p className="card-text text-secondary my-3 flex-grow-1">
          {truncateContent(post.content)}
        </p>
        <div>
          <Link to={`/posts/${post._id}`} className="btn btn-outline-primary btn-sm">
            Read More &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
