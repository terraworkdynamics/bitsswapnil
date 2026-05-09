import mongoose from 'mongoose';

const aptitudeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['Quantitative', 'Logical Reasoning', 'Verbal'],
      required: true,
    },
    questions: [
      {
        id: String,
        text: String,
        options: [String],
        correctIndex: Number,
      },
    ],
    responses: [
      {
        questionId: String,
        selectedIndex: Number,
      },
    ],
    score: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 600 },
    timeUsedSeconds: { type: Number, default: null },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
  },
  { timestamps: true }
);

export default mongoose.model('AptitudeTest', aptitudeSchema);
