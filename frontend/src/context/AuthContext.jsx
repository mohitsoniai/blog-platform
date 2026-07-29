import React, { createContext, useState, useEffect, useContext } from 'react';
import { API_URL } from '../config';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on application load
  useEffect(() => {
    const checkLoggedInUser = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          // Verify with backend that the token is still valid
          const res = await fetch(`${API_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${storedToken}`
            }
          });

          if (res.ok) {
            const data = await res.json();
            setUser(data);
            setToken(storedToken);
          } else {
            // Token is invalid/expired
            logout();
          }
        } catch (err) {
          console.error('Error verifying token:', err);
          // If server is down, keep the local user session to avoid locking out,
          // or log out. Here we keep it simple: just logout or retain.
          // Let's set token but clear loading so the UI can proceed.
          setUser(JSON.parse(storedUser));
        }
      }
      setLoading(false);
    };

    checkLoggedInUser();
  }, []);

  // Register user
  const register = async (username, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Save to local state and localStorage
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify({ _id: data._id, username: data.username, email: data.email }));
    setToken(data.token);
    setUser({ _id: data._id, username: data.username, email: data.email });
    return data;
  };

  // Login user
  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Save to local state and localStorage
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify({ _id: data._id, username: data.username, email: data.email }));
    setToken(data.token);
    setUser({ _id: data._id, username: data.username, email: data.email });
    return data;
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context easily in other components
export const useAuth = () => useContext(AuthContext);
