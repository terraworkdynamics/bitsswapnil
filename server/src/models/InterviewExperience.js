import mongoose from 'mongoose';

const interviewExperienceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, default: '', trim: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    rounds: [{ type: String, trim: true }],
    tips: { type: String, default: '' },
    story: { type: String, default: '', maxlength: 8000 },
    moderated: { type: Boolean, default: false },
    flagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('InterviewExperience', interviewExperienceSchema);
