import mongoose from 'mongoose';

const qaSchema = new mongoose.Schema({
  prompt: String,
  answer: { type: String, default: '' },
  score: { type: Number, default: null },
});

const mockInterviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      required: true,
    },
    roleFocus: { type: String, default: 'Software Engineer' },
    questions: [
      {
        text: String,
        category: { type: String, default: 'Technical' },
        suggestedSeconds: { type: Number, default: 120 },
      },
    ],
    answers: [qaSchema],
    totalScore: { type: Number, default: null },
    maxScore: { type: Number, default: null },
    timerSeconds: { type: Number, default: 900 },
    remainingSeconds: { type: Number, default: null },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'aborted'],
      default: 'in_progress',
    },
    aiNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('MockInterview', mockInterviewSchema);
