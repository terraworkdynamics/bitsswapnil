import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as ctrl from '../controllers/progressController.js';

const r = Router();
r.use(protect);
r.get('/', ctrl.getProgress);
r.post('/', ctrl.upsertProgress);
r.get('/dashboard', ctrl.dashboardSummary);

export default r;
