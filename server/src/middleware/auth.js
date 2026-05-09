import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function jwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'development') return 'dev_only_change_in_env_jwt_secret';
  return process.env.JWT_SECRET;
}

export async function protect(req, res, next) {
  let token;
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) {
    token = auth.split(' ')[1];
  }
  if (!token) {
    res.status(401);
    return next(new Error('Not authorized — no token'));
  }
  try {
    const decoded = jwt.verify(token, jwtSecret());
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      res.status(401);
      return next(new Error('User not found'));
    }
    next();
  } catch {
    res.status(401);
    next(new Error('Not authorized — invalid token'));
  }
}
