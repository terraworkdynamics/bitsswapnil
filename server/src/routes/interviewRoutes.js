import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as ctrl from '../controllers/interviewController.js';

const r = Router();
r.use(protect);
r.post('/start', ctrl.startInterview);
r.get('/mine', ctrl.listMyInterviews);
r.get('/:id', ctrl.getInterview);
r.patch('/:id/answer', ctrl.saveAnswer);
r.post('/:id/finish', ctrl.finalizeInterview);

export default r;
