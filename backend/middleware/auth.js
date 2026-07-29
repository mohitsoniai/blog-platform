import jwt from 'jsonwebtoken';
import { getUsers } from '../config/db.js';

export const protect = async (req, res, next) => {
  let token;

  // Check if token exists in authorization header and starts with 'Bearer'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get users and look up the matching user
      const users = await getUsers();
      const user = users.find((u) => u._id === decoded.id);

      if (!user) {
        return res.status(401).json({ message: 'User not found, authorization denied' });
      }

      // Attach user details to request object (excluding password for security)
      req.user = {
        _id: user._id,
        username: user.username,
        email: user.email,
      };

      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};
