import { Router } from 'express';
import { body } from 'express-validator';
import * as ctrl from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const r = Router();

r.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  ],
  ctrl.register
);
r.post(
  '/login',
  [
    body('email').isEmail(),
    body('password').notEmpty(),
  ],
  ctrl.login
);
r.get('/me', protect, ctrl.getMe);

export default r;
