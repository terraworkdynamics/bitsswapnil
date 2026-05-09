import { validationResult } from 'express-validator';
import User from '../models/User.js';

export async function updateProfile(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join('; ')));
    }
    const { name, skills, weakAreas, resumeUrl, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (name !== undefined) user.name = name;
    if (Array.isArray(skills)) user.skills = skills;
    if (Array.isArray(weakAreas)) user.weakAreas = weakAreas;
    if (resumeUrl !== undefined) user.resumeUrl = resumeUrl;
    if (avatar !== undefined) user.avatar = avatar;
    await user.save();
    res.json({ success: true, user });
  } catch (e) {
    next(e);
  }
}

export async function listUsers(_, res, next) {
  try {
    const users = await User.find({}).select('-password').lean();
    res.json({ success: true, users });
  } catch (e) {
    next(e);
  }
}
