import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as ctrl from '../controllers/experienceController.js';

const r = Router();
r.get('/', ctrl.listExperiences);
r.post('/', protect, ctrl.createExperience);
r.delete('/:id', protect, ctrl.deleteOwnExperience);

export default r;
