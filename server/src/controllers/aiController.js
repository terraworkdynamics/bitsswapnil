import ProgressTracking from '../models/ProgressTracking.js';
import Score from '../models/Score.js';
import User from '../models/User.js';
import { suggestWeakAreas, recommendTopics, generateInterviewQuestions } from '../services/aiService.js';

/** In-memory usage log for demos / future persistence */
export const aiUsageLog = [];

export async function aiInsights(req, res, next) {
  try {
    const progressDocs = await ProgressTracking.find({ user: req.user._id }).lean();
    const recentScores = await Score.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    const user = await User.findById(req.user._id).lean();
    const payload = suggestWeakAreas({
      progressDocs,
      recentScores,
      skills: user.skills || [],
    });
    aiUsageLog.push({
      at: new Date().toISOString(),
      user: String(req.user._id),
      action: 'insights',
      provider: payload.provider,
    });
    res.json({ success: true, ...payload });
  } catch (e) {
    next(e);
  }
}

export async function aiTopicRecommendations(req, res, next) {
  try {
    const { weakAreas } = req.body;
    const recs = recommendTopics(weakAreas || []);
    aiUsageLog.push({
      at: new Date().toISOString(),
      user: String(req.user._id),
      action: 'topic_recommendations',
    });
    res.json({ success: true, recommendations: recs });
  } catch (e) {
    next(e);
  }
}

export async function aiPreviewQuestions(req, res, next) {
  try {
    const { difficulty, roleFocus } = req.body;
    const gen = await generateInterviewQuestions({
      difficulty: difficulty || 'Intermediate',
      roleFocus: roleFocus || 'Software Engineer',
    });
    aiUsageLog.push({
      at: new Date().toISOString(),
      user: String(req.user._id),
      action: 'preview_questions',
      provider: gen.provider,
    });
    res.json({ success: true, ...gen });
  } catch (e) {
    next(e);
  }
}

export function getAiUsageLog(req, res, next) {
  try {
    res.json({ success: true, log: aiUsageLog.slice(-100).reverse() });
  } catch (e) {
    next(e);
  }
}
