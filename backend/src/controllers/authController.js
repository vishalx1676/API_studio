import bcrypt from 'bcryptjs';
import validator from 'validator';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

const COOKIE_NAME = 'api_studio_token';

// Keep cookie settings in one place so login and logout stay consistent.
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

const sendAuthCookie = (res, userId) => {
  const token = signToken(userId);
  res.cookie(COOKIE_NAME, token, cookieOptions);
};

export const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ message: 'Name must be 2–60 characters' });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }

  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ message: 'Password must be 8–72 characters' });
  }

  if (await User.exists({ email })) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashedPassword });

  sendAuthCookie(res, user._id.toString());
  return res.status(201).json({ user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!validator.isEmail(email) || !password) {
    return res.status(400).json({ message: 'Enter a valid email and password' });
  }

  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = user && await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  sendAuthCookie(res, user._id.toString());
  return res.json({ user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  return res.json({ user: publicUser(req.user) });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return res.json({ message: 'Logged out successfully' });
});
