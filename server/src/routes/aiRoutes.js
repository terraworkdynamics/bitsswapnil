import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as ctrl from '../controllers/aiController.js';

const r = Router();
r.use(protect);
r.get('/insights', ctrl.aiInsights);
r.post('/recommend-topics', ctrl.aiTopicRecommendations);
r.post('/preview-questions', ctrl.aiPreviewQuestions);

export default r;
