import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  let token;

  // 1. Try cookie first (browser clients)
  if (req.cookies?.fable_token) {
    token = req.cookies.fable_token;
  }
  // 2. Fall back to Authorization header (mobile / API clients)
  else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User no longer exists' });

    // Reject token if tokenVersion doesn't match — means user logged out or was force-invalidated
    if (decoded.tokenVersion !== req.user.tokenVersion) {
      return res.status(401).json({ message: 'Session expired, please login again' });
    }

    next();
  } catch {
    res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

export default protect;
