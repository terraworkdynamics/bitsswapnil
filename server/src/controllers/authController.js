import { validationResult } from 'express-validator';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join('; ')));
    }
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      res.status(400);
      return next(new Error('Email already registered'));
    }
    const user = await User.create({
      name,
      email,
      password,
      role: 'student',
    });
    user.password = undefined;
    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user,
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400);
      return next(new Error(errors.array().map((e) => e.msg).join('; ')));
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      return next(new Error('Invalid credentials'));
    }
    user.password = undefined;
    res.json({
      success: true,
      token: generateToken(user._id),
      user,
    });
  } catch (e) {
    next(e);
  }
}

export async function getMe(req, res, next) {
  try {
    res.json({ success: true, user: req.user });
  } catch (e) {
    next(e);
  }
}
