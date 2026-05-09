import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import * as ctrl from '../controllers/userController.js';

const r = Router();
r.use(protect);
r.patch(
  '/profile',
  [
    body('name').optional().trim().notEmpty(),
    body('skills').optional().isArray(),
    body('weakAreas').optional().isArray(),
  ],
  ctrl.updateProfile
);

export default r;
