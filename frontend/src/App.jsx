import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';
import PostDetail from './pages/PostDetail';
import EditPost from './pages/EditPost';

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading application...</span>
          </div>
          <p className="mt-3 text-muted">Checking authentication session...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-vh-100 bg-light d-flex flex-column">
        <Navbar />
        <main className="container flex-grow-1 pb-5">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/posts/create" element={<CreatePost />} />
            <Route path="/posts/:id" element={<PostDetail />} />
            <Route path="/posts/:id/edit" element={<EditPost />} />
            {/* Fallback route */}
            <Route path="*" element={
              <div className="text-center my-5">
                <h2 className="fw-bold">404 - Page Not Found</h2>
                <p className="text-muted">The page you are looking for does not exist.</p>
                <a href="/" className="btn btn-primary mt-2">Go Home</a>
              </div>
            } />
          </Routes>
        </main>
        <footer className="bg-dark text-light py-3 mt-auto text-center">
          <div className="container">
            <span className="text-muted small">© {new Date().getFullYear()} Beginner Blog Platform. Built with React & Node.js.</span>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

