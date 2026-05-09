import InterviewExperience from '../models/InterviewExperience.js';

export async function createExperience(req, res, next) {
  try {
    const { company, role, difficulty, rounds, tips, story } = req.body;
    const doc = await InterviewExperience.create({
      user: req.user._id,
      company,
      role,
      difficulty,
      rounds,
      tips,
      story,
    });
    await doc.populate('user', 'name email');
    res.status(201).json({ success: true, experience: doc });
  } catch (e) {
    next(e);
  }
}

export async function listExperiences(req, res, next) {
  try {
    const experiences = await InterviewExperience.find({
      moderated: false,
      flagged: false,
    })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, experiences });
  } catch (e) {
    next(e);
  }
}

export async function deleteOwnExperience(req, res, next) {
  try {
    const doc = await InterviewExperience.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!doc) {
      res.status(404);
      return next(new Error('Experience not found'));
    }
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
}
