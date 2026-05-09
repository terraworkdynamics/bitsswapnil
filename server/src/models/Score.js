import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['mock_interview', 'aptitude', 'overall'],
      required: true,
    },
    category: { type: String, default: '' },
    value: { type: Number, required: true },
    max: { type: Number, default: 100 },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model('Score', scoreSchema);
