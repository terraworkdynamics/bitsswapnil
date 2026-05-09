import AptitudeTest from '../models/AptitudeTest.js';
import Score from '../models/Score.js';
import { randomQuestions } from '../data/aptitudeQuestions.js';

export async function startAptitude(req, res, next) {
  try {
    const { category, questionCount = 5, durationSeconds = 600 } = req.body;
    if (!['Quantitative', 'Logical Reasoning', 'Verbal'].includes(category)) {
      res.status(400);
      return next(new Error('Invalid category'));
    }
    const questions = randomQuestions(category, Number(questionCount) || 5);
    const doc = await AptitudeTest.create({
      user: req.user._id,
      category,
      questions,
      responses: [],
      totalQuestions: questions.length,
      durationSeconds: Number(durationSeconds) || 600,
      status: 'in_progress',
    });
    res.status(201).json({
      success: true,
      test: {
        ...doc.toObject(),
        questions: doc.questions.map((q) => ({
          id: q.id,
          text: q.text,
          options: q.options,
        })),
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function listMyTests(req, res, next) {
  try {
    const tests = await AptitudeTest.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, tests });
  } catch (e) {
    next(e);
  }
}

export async function submitAptitude(req, res, next) {
  try {
    const { responses, timeUsedSeconds } = req.body;
    const test = await AptitudeTest.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!test) {
      res.status(404);
      return next(new Error('Test not found'));
    }
    test.responses = responses || [];
    test.timeUsedSeconds = timeUsedSeconds ?? null;

    let correct = 0;
    test.questions.forEach((q) => {
      const r = test.responses.find((x) => x.questionId === q.id);
      if (r && r.selectedIndex === q.correctIndex) correct += 1;
    });
    test.score = test.totalQuestions
      ? Math.round((correct / test.totalQuestions) * 100)
      : 0;
    test.status = 'completed';
    await test.save();
    await Score.create({
      user: req.user._id,
      type: 'aptitude',
      category: test.category,
      value: test.score,
      max: 100,
      meta: { aptitudeTestId: test._id },
    });
    const detailed = test.questions.map((q) => {
      const r = test.responses.find((x) => x.questionId === q.id);
      return {
        id: q.id,
        selectedIndex: r?.selectedIndex,
        correctIndex: q.correctIndex,
        correct: r?.selectedIndex === q.correctIndex,
      };
    });

    res.json({
      success: true,
      test,
      breakdown: detailed,
      correctCount: correct,
    });
  } catch (e) {
    next(e);
  }
}
