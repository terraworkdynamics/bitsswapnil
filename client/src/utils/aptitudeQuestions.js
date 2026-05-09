/** Curated aptitude bank — runs purely client-side now that storage is Supabase. */

export const APTITUDE_BANK = {
  Quantitative: [
    {
      id: 'q1',
      text: 'If the cost price of an article is ₹400 and profit is 25%, what is the selling price?',
      options: ['₹480', '₹500', '₹520', '₹450'],
      correctIndex: 1,
    },
    {
      id: 'q2',
      text: 'A train 200m long crosses a pole in 10s. Speed of train (km/h)?',
      options: ['36', '72', '54', '90'],
      correctIndex: 1,
    },
    {
      id: 'q3',
      text: 'Simple interest on ₹5000 at 8% per annum for 3 years?',
      options: ['₹900', '₹1000', '₹1200', '₹800'],
      correctIndex: 2,
    },
    {
      id: 'q4',
      text: 'What is (0.125)³ expressed as a fraction?',
      options: ['1/512', '1/64', '1/256', '1/128'],
      correctIndex: 0,
    },
    {
      id: 'q5',
      text: 'Ratio of ages A:B is 3:5. After 10 years it becomes 5:7. Current age of A?',
      options: ['15', '18', '12', '20'],
      correctIndex: 0,
    },
  ],
  'Logical Reasoning': [
    {
      id: 'l1',
      text: 'Find the odd one out: Square, Circle, Triangle, Cube',
      options: ['Square', 'Circle', 'Triangle', 'Cube'],
      correctIndex: 1,
    },
    {
      id: 'l2',
      text: 'If all Bloops are Razzies and all Razzies are Lazzies, are all Bloops Lazzies?',
      options: ['Yes', 'No', 'Cannot say', 'Only some'],
      correctIndex: 0,
    },
    {
      id: 'l3',
      text: 'Series: 2, 6, 12, 20, ?',
      options: ['28', '30', '32', '36'],
      correctIndex: 1,
    },
    {
      id: 'l4',
      text: 'If Monday is day 1, what day is 10 days later?',
      options: ['Thursday', 'Wednesday', 'Friday', 'Tuesday'],
      correctIndex: 0,
    },
    {
      id: 'l5',
      text: 'Which number replaces ? : 3, 9, 27, ?',
      options: ['54', '81', '72', '64'],
      correctIndex: 1,
    },
  ],
  Verbal: [
    {
      id: 'v1',
      text: 'Choose the word closest in meaning to BENEVOLENT',
      options: ['Kind', 'Cruel', 'Indifferent', 'Hostile'],
      correctIndex: 0,
    },
    {
      id: 'v2',
      text: 'Fill in: The committee reached a ______ decision.',
      options: ['unanimous', 'ambiguous', 'trivial', 'redundant'],
      correctIndex: 0,
    },
    {
      id: 'v3',
      text: 'Antonym of EPHEMERAL',
      options: ['Transient', 'Lasting', 'Fragile', 'Mutable'],
      correctIndex: 1,
    },
    {
      id: 'v4',
      text: 'Identify the grammatically correct sentence:',
      options: [
        'She don’t like coffee.',
        'She doesn’t likes coffee.',
        'She doesn’t like coffee.',
        'She not like coffee.',
      ],
      correctIndex: 2,
    },
    {
      id: 'v5',
      text: 'Choose the correctly spelled word:',
      options: ['Accomodate', 'Acommodate', 'Accommodate', 'Acomodate'],
      correctIndex: 2,
    },
  ],
}

export function randomQuestions(category, count = 5) {
  const pool = [...(APTITUDE_BANK[category] || [])]
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, Math.min(count, pool.length))
}
