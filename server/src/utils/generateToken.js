import jwt from 'jsonwebtoken';

function jwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'development') return 'dev_only_change_in_env_jwt_secret';
  throw new Error('JWT_SECRET must be set in production');
}

export function generateToken(userId) {
  return jwt.sign({ id: userId }, jwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}
