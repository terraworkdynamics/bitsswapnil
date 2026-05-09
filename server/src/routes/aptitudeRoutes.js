import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as ctrl from '../controllers/aptitudeController.js';

const r = Router();
r.use(protect);
r.post('/start', ctrl.startAptitude);
r.get('/mine', ctrl.listMyTests);
r.post('/:id/submit', ctrl.submitAptitude);

export default r;
