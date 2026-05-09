import ProgressTracking from '../models/ProgressTracking.js';
import Score from '../models/Score.js';
import MockInterview from '../models/MockInterview.js';
import AptitudeTest from '../models/AptitudeTest.js';

export async function getProgress(req, res, next) {
  try {
    const docs = await ProgressTracking.find({ user: req.user._id }).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, progress: docs });
  } catch (e) {
    next(e);
  }
}

export async function upsertProgress(req, res, next) {
  try {
    const { topic, progressPercent, streak } = req.body;
    const $set = {
      progressPercent: Math.min(100, Math.max(0, Number(progressPercent) || 0)),
      lastActivity: new Date(),
    };
    if (streak !== undefined) $set.streak = Number(streak);
    const doc = await ProgressTracking.findOneAndUpdate(
      { user: req.user._id, topic },
      { $set },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ success: true, item: doc });
  } catch (e) {
    next(e);
  }
}

export async function dashboardSummary(req, res, next) {
  try {
    const [mockCount, aptCount, latestMock, latestApt, scores, progress] = await Promise.all([
      MockInterview.countDocuments({ user: req.user._id, status: 'completed' }),
      AptitudeTest.countDocuments({ user: req.user._id, status: 'completed' }),
      MockInterview.findOne({ user: req.user._id, status: 'completed' })
        .sort({ updatedAt: -1 })
        .lean(),
      AptitudeTest.findOne({ user: req.user._id, status: 'completed' })
        .sort({ updatedAt: -1 })
        .lean(),
      Score.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(12).lean(),
      ProgressTracking.find({ user: req.user._id }).lean(),
    ]);

    const avgMock =
      scores.filter((s) => s.type === 'mock_interview').reduce((a, s) => a + s.value, 0) /
        Math.max(1, scores.filter((s) => s.type === 'mock_interview').length) || 0;
    const avgApt =
      scores.filter((s) => s.type === 'aptitude').reduce((a, s) => a + s.value, 0) /
        Math.max(1, scores.filter((s) => s.type === 'aptitude').length) || 0;

    res.json({
      success: true,
      summary: {
        completedMocks: mockCount,
        completedAptitude: aptCount,
        latestMockScore: latestMock?.totalScore ?? null,
        latestAptitudeScore: latestApt?.score ?? null,
        averageMockScore: Math.round(avgMock),
        averageAptitudeScore: Math.round(avgApt),
        scores,
        progress,
      },
    });
  } catch (e) {
    next(e);
  }
}
