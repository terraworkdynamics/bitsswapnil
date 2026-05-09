import User from '../models/User.js';
import InterviewExperience from '../models/InterviewExperience.js';
import MockInterview from '../models/MockInterview.js';
import AptitudeTest from '../models/AptitudeTest.js';
import Score from '../models/Score.js';

export async function stats(req, res, next) {
  try {
    const [users, admins, experiences, mocks, aptitude, scores] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'admin' }),
      InterviewExperience.countDocuments(),
      MockInterview.countDocuments(),
      AptitudeTest.countDocuments(),
      Score.countDocuments(),
    ]);
    res.json({
      success: true,
      stats: { users, admins, experiences, mocks, aptitude, scores },
    });
  } catch (e) {
    next(e);
  }
}

export async function removeExperience(req, res, next) {
  try {
    await InterviewExperience.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
}

export async function toggleFlagExperience(req, res, next) {
  try {
    const doc = await InterviewExperience.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Experience not found'));
    }
    doc.flagged = !doc.flagged;
    await doc.save();
    res.json({ success: true, experience: doc });
  } catch (e) {
    next(e);
  }
}

export async function listExperiencesAdmin(req, res, next) {
  try {
    const experiences = await InterviewExperience.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, experiences });
  } catch (e) {
    next(e);
  }
}

export async function deleteUser(req, res, next) {
  try {
    if (req.params.id === String(req.user._id)) {
      res.status(400);
      return next(new Error('Cannot delete yourself'));
    }
    const target = await User.findById(req.params.id);
    if (target?.role === 'admin') {
      res.status(400);
      return next(new Error('Cannot delete another admin'));
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
}
