import { Badge, LearningChallenge } from '../types';

export const LEARNING_CHALLENGES: LearningChallenge[] = [
  {
    id: 'math-quick-01',
    title: 'Rate of Change & Compounding',
    category: 'Mathematics',
    durationMinutes: 2,
    xpReward: 40,
    difficulty: 'Foundation',
    description: 'A crisp 2-minute check on percentage growth and mathematical reasoning.',
    questions: [
      {
        id: 'm1-q1',
        prompt: 'A study habit increases your weekly problem-solving output by 20% in Week 1, then decreases by 20% in Week 2. Compared to the start, your Week 2 output is:',
        options: [
          'Exactly the same (100%)',
          '4% lower (96%)',
          '4% higher (104%)',
          '2% lower (98%)',
        ],
        correctIndex: 1,
        explanation: '100 × 1.20 = 120, and 120 × 0.80 = 96. Asymmetric percentage bases are a classic quantitative trap!',
      },
      {
        id: 'm1-q2',
        prompt: 'If f(x) = 3x² - 2x + 5, what is the instantaneous rate of change f\'(x) at x = 2?',
        options: ['10', '12', '8', '13'],
        correctIndex: 0,
        explanation: 'f\'(x) = 6x - 2. Evaluating at x = 2 gives 6(2) - 2 = 10.',
      },
    ],
  },
  {
    id: 'prog-quick-01',
    title: 'Clean Logic & Time Complexity',
    category: 'Programming',
    durationMinutes: 2,
    xpReward: 45,
    difficulty: 'Intermediate',
    description: 'Spot algorithmic efficiency and edge cases in under two minutes.',
    questions: [
      {
        id: 'p1-q1',
        prompt: 'You need to check whether any student ID in a list of 100,000 IDs appears twice. Which structure gives the fastest average lookup?',
        options: [
          'Nested loop over an array (O(n²))',
          'Hash Set lookup while iterating once (O(n))',
          'Linear search from the end',
          'Bubble sort followed by scan',
        ],
        correctIndex: 1,
        explanation: 'A Hash Set provides O(1) average lookup per element, making duplicate detection O(n) overall.',
      },
      {
        id: 'p1-q2',
        prompt: 'Why should API keys never be placed in frontend React/Vite code?',
        options: [
          'Vite cannot compile strings longer than 20 characters',
          'Frontend bundles are downloaded to the user’s browser and can be inspected by anyone',
          'React strips environment variables automatically',
          'Browsers block HTTPS calls with keys',
        ],
        correctIndex: 1,
        explanation: 'Anything shipped to the browser is public. Secret keys must stay on a backend server.',
      },
    ],
  },
  {
    id: 'rev-quick-01',
    title: 'Active Recall & Exam Strategy',
    category: 'Subject Revision',
    durationMinutes: 1,
    xpReward: 35,
    difficulty: 'Foundation',
    description: 'Evidence-backed revision habits you can apply even during exam week.',
    questions: [
      {
        id: 'r1-q1',
        prompt: 'Which revision method produces stronger long-term retention than re-reading highlighted notes?',
        options: [
          'Reading the same chapter 4 times in one night',
          'Testing yourself from memory (active recall) and spacing sessions out',
          'Copying textbook paragraphs word-for-word',
          'Studying without breaks for 5 hours',
        ],
        correctIndex: 1,
        explanation: 'Retrieval practice (active recall) + spaced repetition consistently outperforms passive re-reading.',
      },
    ],
  },
  {
    id: 'career-quick-01',
    title: 'Decoding Career Pathways',
    category: 'Career Awareness',
    durationMinutes: 2,
    xpReward: 40,
    difficulty: 'Foundation',
    description: 'Separate myths from reality when choosing degrees and roles.',
    questions: [
      {
        id: 'c1-q1',
        prompt: 'What is the most reliable way to evaluate whether a career path fits you before committing?',
        options: [
          'Only looking at highest reported peak salaries',
          'Building a small starter project and reviewing day-to-day skills & entry routes',
          'Choosing whatever is trending on social media this month',
          'Waiting until final year to research options',
        ],
        correctIndex: 1,
        explanation: 'Hands-on mini-projects and understanding daily work reveal true fit far better than hype.',
      },
    ],
  },
  {
    id: 'reason-quick-01',
    title: 'Structured Analytical Reasoning',
    category: 'Reasoning',
    durationMinutes: 2,
    xpReward: 50,
    difficulty: 'Stretch',
    description: 'Short deductive reasoning puzzle for sharp decision-making.',
    questions: [
      {
        id: 'rs1-q1',
        prompt: 'All Data Scientists in a team know Python. Some people who know Python are Product Designers. Which statement MUST be true?',
        options: [
          'All Product Designers are Data Scientists',
          'Some Data Scientists are Product Designers',
          'No Data Scientist can be a Product Designer',
          'None of the above can be concluded with certainty',
        ],
        correctIndex: 3,
        explanation: 'Sharing a superset ("knows Python") does not guarantee overlap between the two subsets.',
      },
    ],
  },
];

export const BADGES: Badge[] = [
  {
    id: 'first-step',
    title: 'First Clarity Step',
    description: 'Completed your first meaningful learning challenge.',
    icon: 'Compass',
  },
  {
    id: 'streak-3',
    title: 'Three-Day Rhythm',
    description: 'Maintained a 3-day genuine learning streak.',
    icon: 'Flame',
  },
  {
    id: 'streak-7',
    title: 'Weekly Scholar',
    description: 'Maintained a 7-day genuine learning streak.',
    icon: 'Award',
  },
  {
    id: 'path-explorer',
    title: 'Pathway Explorer',
    description: 'Explored 3 or more career branches in Career Navigator.',
    icon: 'Map',
  },
  {
    id: 'portfolio-builder',
    title: 'Proof of Work',
    description: 'Added items to your Student Portfolio.',
    icon: 'Briefcase',
  },
  {
    id: 'xp-300',
    title: 'Momentum Builder',
    description: 'Earned 300+ total XP across challenges and exploration.',
    icon: 'Sparkles',
  },
];

