/**
 * Seed demo users, progress, and sample content.
 * Run: npm run seed (from server/)
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ProgressTracking from '../models/ProgressTracking.js';
import InterviewExperience from '../models/InterviewExperience.js';
import Score from '../models/Score.js';

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_interview_prep';

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected. Seeding...');

  let admin = await User.findOne({ email: 'admin@prep.io' });
  if (!admin) {
    admin = await User.create({
      name: 'Platform Admin',
      email: 'admin@prep.io',
      password: 'Admin123!',
      role: 'admin',
      skills: ['Interview Design', 'Analytics'],
    });
    console.log('Created admin: admin@prep.io / Admin123!');
  }

  let student = await User.findOne({ email: 'student@prep.io' });
  if (!student) {
    student = await User.create({
      name: 'Demo Student',
      email: 'student@prep.io',
      password: 'Student123!',
      role: 'student',
      skills: ['React', 'Node.js', 'Algorithms'],
      weakAreas: ['System design', 'Stress timing'],
    });
    console.log('Created student: student@prep.io / Student123!');
  }

  await ProgressTracking.deleteMany({ user: student._id });
  await ProgressTracking.insertMany([
    { user: student._id, topic: 'DSA', progressPercent: 72, streak: 5 },
    { user: student._id, topic: 'Behavioral', progressPercent: 54, streak: 3 },
    { user: student._id, topic: 'Aptitude', progressPercent: 81, streak: 7 },
  ]);

  await Score.deleteMany({ user: student._id });
  await Score.insertMany([
    { user: student._id, type: 'mock_interview', category: 'Intermediate', value: 78, max: 100 },
    { user: student._id, type: 'aptitude', category: 'Quantitative', value: 82, max: 100 },
  ]);

  const existingExp = await InterviewExperience.countDocuments({});
  if (existingExp === 0) {
    await InterviewExperience.create({
      user: student._id,
      company: 'TechNova Labs',
      role: 'SDE Intern',
      difficulty: 'Medium',
      rounds: ['OA', 'Technical', 'HR'],
      tips: 'Explain thought process out loud; they value clarity over speed.',
      story: 'Two DSA problems on graphs and one on binary search variation. HR focused on teamwork.',
    });
    console.log('Added sample interview experience.');
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
