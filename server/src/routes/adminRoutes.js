import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import * as admin from '../controllers/adminController.js';
import * as user from '../controllers/userController.js';
import * as ai from '../controllers/aiController.js';

const r = Router();
r.use(protect, authorize('admin'));
r.get('/stats', admin.stats);
r.get('/experiences', admin.listExperiencesAdmin);
r.get('/users', user.listUsers);
r.delete('/users/:id', admin.deleteUser);
r.delete('/experiences/:id', admin.removeExperience);
r.patch('/experiences/:id/flag', admin.toggleFlagExperience);
r.get('/ai/log', ai.getAiUsageLog);

export default r;
