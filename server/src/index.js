import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart_interview_prep';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.warn('[warn] JWT_SECRET missing or weak — set a strong secret in .env');
}

connectDB(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Mongo connection failed:', err.message);
    process.exit(1);
  });
