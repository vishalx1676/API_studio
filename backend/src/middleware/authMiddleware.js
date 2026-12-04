import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  // cookie-parser makes cookies available through req.cookies.
  const token = req.cookies?.api_studio_token;

  if (!token) {
    return res.status(401).json({ message: 'Please log in to continue' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);

    if (!user) {
      return res.status(401).json({ message: 'Account not found' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session is invalid or has expired' });
  }
});
