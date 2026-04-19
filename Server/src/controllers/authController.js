import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const COOKIE_NAME = 'fable_token';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

const generateToken = (id, tokenVersion) =>
  jwt.sign({ id, tokenVersion }, process.env.JWT_SECRET, { expiresIn: '7d' });

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: COOKIE_MAX_AGE,
  path: '/',
};

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  membership: user.membership,
  avatar: user.avatar,
});

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'Email already in use' });

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id, user.tokenVersion);

  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.status(201).json({ user: safeUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = generateToken(user._id, user.tokenVersion);

  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({ user: safeUser(user) });
};

export const logout = async (req, res) => {
  // Increment tokenVersion to invalidate all existing tokens for this user
  if (req.cookies?.fable_token) {
    try {
      const decoded = jwt.verify(req.cookies.fable_token, process.env.JWT_SECRET);
      await User.findByIdAndUpdate(decoded.id, { $inc: { tokenVersion: 1 } });
    } catch {
      // token already invalid — still clear the cookie
    }
  }
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: 0 });
  res.json({ message: 'Logged out successfully' });
};
