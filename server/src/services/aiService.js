/**
 * AI Assistance — structured for swapping OpenAI in without refactoring callers.
 * When OPENAI_API_KEY is absent, deterministic dummy generators run.
 */

import crypto from 'crypto';

const DUMMY_BANK = {
  Beginner: [
    { text: 'Tell me about yourself in 90 seconds.', category: 'Behavioral', suggestedSeconds: 90 },
    { text: 'Why do you want this role?', category: 'Motivation', suggestedSeconds: 60 },
    {
      text: 'Describe a time you collaborated in a team project.',
      category: 'STAR',
      suggestedSeconds: 120,
    },
  ],
  Intermediate: [
    { text: 'Explain REST vs GraphQL trade-offs briefly.', category: 'Technical', suggestedSeconds: 120 },
    { text: 'How would you debug a slow API endpoint?', category: 'Technical', suggestedSeconds: 180 },
    { text: 'Design a URL shortener at a high level.', category: 'System Design Lite', suggestedSeconds: 240 },
  ],
  Advanced: [
    {
      text: 'Discuss consistency models and where you would pick each.',
      category: 'Distributed Systems',
      suggestedSeconds: 300,
    },
    {
      text: 'How do you prioritize tech debt versus feature velocity?',
      category: 'Leadership',
      suggestedSeconds: 180,
    },
    {
      text: 'Critique microservices versus modular monolith for an early-stage product.',
      category: 'Architecture',
      suggestedSeconds: 300,
    },
  ],
};

function hashSeed(parts) {
  return crypto.createHash('sha256').update(parts.join('|')).digest('hex').slice(0, 16);
}

export async function generateInterviewQuestions({
  difficulty = 'Intermediate',
  roleFocus = 'Software Engineer',
}) {
  if (process.env.OPENAI_API_KEY) {
    try {
      return await generateWithOpenAI({ difficulty, roleFocus });
    } catch {
      // fall through to dummy
    }
  }
  const bank = DUMMY_BANK[difficulty] || DUMMY_BANK.Intermediate;
  const variant = hashSeed([difficulty, roleFocus]);
  const shuffled = [...bank].sort((a, b) => `${a.text}${variant}`.localeCompare(`${b.text}${variant}`));

  const questions = shuffled.slice(0, Math.min(4, shuffled.length)).map((q) => ({
    text: `${q.text}\n(${roleFocus} context • ${variant.slice(0, 4)})`,
    category: q.category,
    suggestedSeconds: q.suggestedSeconds,
  }));

  return {
    provider: 'dummy',
    questions,
    rationale: `Generated ${questions.length} prompts tuned for "${roleFocus}" at ${difficulty} level (dummy tier).`,
  };
}

async function generateWithOpenAI({ difficulty, roleFocus }) {
  const { default: OpenAI } = await import('openai');
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const res = await client.chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content:
          'You are an interview coach. Return strict JSON only: {"questions":[{"text","category","suggestedSeconds"}]} with 4 items.',
      },
      {
        role: 'user',
        content: `Role: ${roleFocus}. Difficulty: ${difficulty}. Mix behavioral and technical.`,
      },
    ],
    response_format: { type: 'json_object' },
  });
  const raw = res.choices[0]?.message?.content || '{}';
  const parsed = JSON.parse(raw);
  return {
    provider: 'openai',
    questions: parsed.questions || [],
    rationale: `OpenAI (${model}) generated interview set.`,
  };
}

/** Score a textual answer — lightweight heuristic suitable for demos */
export function scoreAnswer(answerText = '', difficulty = 'Intermediate') {
  const text = answerText.trim();
  const lenScore = Math.min(40, Math.floor(text.length / 25) * 5);
  let keywordBonus = 0;
  const keywords =
    difficulty === 'Beginner'
      ? ['team', 'learn', 'goal', 'project']
      : difficulty === 'Advanced'
        ? ['trade', 'scal', 'consist', 'latency', 'cache', 'observ']
        : ['api', 'design', 'test', 'user', 'data', 'debug'];
  const lower = text.toLowerCase();
  keywords.forEach((k) => {
    if (lower.includes(k)) keywordBonus += 6;
  });
  const base = Math.min(100, lenScore + Math.min(40, keywordBonus));
  return Math.round(base);
}

export function suggestWeakAreas({ progressDocs = [], recentScores = [], skills = [] }) {
  const topics = (progressDocs || []).filter((p) => p.progressPercent < 60).map((p) => p.topic);
  const lowAptitude = (recentScores || []).filter((s) => s.type === 'aptitude' && s.value < 60);
  const guess = new Set([
    ...topics,
    ...(lowAptitude.length ? ['Quantitative reasoning drill', 'Timed MCQ practice'] : []),
    ...(skills.length < 3 ? ['Resume storytelling', 'STAR framework'] : []),
  ]);
  if (guess.size === 0) {
    ['System design basics', 'Behavioral depth', 'Aptitude speed'].forEach((t) => guess.add(t));
  }
  return {
    provider: process.env.OPENAI_API_KEY ? 'openai-capable' : 'dummy',
    weakAreas: [...guess].slice(0, 5),
    tips: 'Focus 20 minutes daily on one weak topic; log reflections after each mock.',
  };
}

export function recommendTopics(weakAreas = []) {
  const map = {
    'System design basics': ['Read HLD case studies', 'Sketch 3 designs on paper weekly'],
    'Behavioral depth': ['Draft 10 STAR stories', 'Record answers and trim filler words'],
    'Aptitude speed': ['Daily 15-min timed quizzes', 'Error log for silly mistakes'],
  };
  return weakAreas.flatMap((w) => map[w] || [`Deep dive: ${w}`]);
}
