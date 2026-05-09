import MockInterview from '../models/MockInterview.js';
import Score from '../models/Score.js';
import { generateInterviewQuestions, scoreAnswer } from '../services/aiService.js';

const TIMER_MAP = {
  Beginner: 720,
  Intermediate: 900,
  Advanced: 1200,
};

export async function startInterview(req, res, next) {
  try {
    const { difficulty = 'Intermediate', roleFocus } = req.body;
    const gen = await generateInterviewQuestions({
      difficulty,
      roleFocus: roleFocus || 'Software Engineer',
    });
    const doc = await MockInterview.create({
      user: req.user._id,
      difficulty,
      roleFocus: roleFocus || 'Software Engineer',
      questions: gen.questions,
      timerSeconds: TIMER_MAP[difficulty] || 900,
      remainingSeconds: TIMER_MAP[difficulty] || 900,
      aiNotes: gen.rationale,
      status: 'in_progress',
    });
    res.status(201).json({
      success: true,
      interview: doc,
      ai: { provider: gen.provider },
    });
  } catch (e) {
    next(e);
  }
}

export async function listMyInterviews(req, res, next) {
  try {
    const list = await MockInterview.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, interviews: list });
  } catch (e) {
    next(e);
  }
}

export async function getInterview(req, res, next) {
  try {
    const interview = await MockInterview.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).lean();
    if (!interview) {
      res.status(404);
      return next(new Error('Interview not found'));
    }
    res.json({ success: true, interview });
  } catch (e) {
    next(e);
  }
}

export async function saveAnswer(req, res, next) {
  try {
    const { index, answer, remainingSeconds } = req.body;
    const interview = await MockInterview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!interview) {
      res.status(404);
      return next(new Error('Interview not found'));
    }
    while (interview.answers.length <= index) {
      interview.answers.push({
        prompt: interview.questions[interview.answers.length]?.text || '',
        answer: '',
        score: null,
      });
    }
    interview.answers[index].answer = answer || '';
    interview.answers[index].prompt = interview.questions[index]?.text || '';
    interview.answers[index].score = scoreAnswer(answer, interview.difficulty);
    if (remainingSeconds !== undefined) interview.remainingSeconds = remainingSeconds;
    await interview.save();
    res.json({ success: true, interview });
  } catch (e) {
    next(e);
  }
}

export async function finalizeInterview(req, res, next) {
  try {
    const interview = await MockInterview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!interview) {
      res.status(404);
      return next(new Error('Interview not found'));
    }
    const scores = interview.answers.map((a) => a.score || 0).filter((s) => s > 0);
    const sum = scores.reduce((a, b) => a + b, 0);
    interview.totalScore = scores.length ? Math.round(sum / scores.length) : 0;
    interview.maxScore = 100;
    interview.status = 'completed';
    if (req.body.remainingSeconds !== undefined) interview.remainingSeconds = req.body.remainingSeconds;
    await interview.save();
    await Score.create({
      user: req.user._id,
      type: 'mock_interview',
      category: interview.difficulty,
      value: interview.totalScore,
      max: 100,
      meta: { mockInterviewId: interview._id },
    });
    res.json({ success: true, interview });
  } catch (e) {
    next(e);
  }
}
