import { CareerOSState } from '../types';
import { calculateStreaks, getLocalDateString } from '../services/storage';

export function buildDemoStudentState(): CareerOSState {
  const today = new Date();
  const d0 = getLocalDateString(today);
  const d1 = getLocalDateString(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1));
  const d2 = getLocalDateString(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2));
  const d3 = getLocalDateString(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3));
  const d5 = getLocalDateString(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5));

  const activeDates = [d5, d3, d2, d1]; // Today (d0) is still open so judge can complete today's challenge!
  const streaks = calculateStreaks(activeDates, d0);

  return {
    profile: {
      id: 'demo_aarav_sharma',
      name: 'Aarav Menon',
      ageRange: '18-21',
      country: 'India',
      region: 'Karnataka',
      educationalStage: 'undergraduate',
      currentClassOrYear: '2nd Year B.Tech (Computer Science & Data)',
      favouriteSubjects: ['Mathematics', 'Computer Science', 'Economics'],
      interests: ['Data & Patterns', 'Building Products', 'AI & Technology'],
      strengths: ['Analytical Thinking', 'Structured Problem Solving', 'Curious Learner'],
      learningPreferences: ['Hands-on Projects', 'Short Daily Challenges'],
      careerAmbitions: ['Data Scientist', 'AI Application Engineer'],
      currentChallenges: ['Choosing between pure SWE and Data Science', 'Building a standout internship portfolio'],
      companion: 'girl',
      companionName: 'Aiko',
      examMode: false,
      onboardingCompleted: true,
      isDemoProfile: true,
      notifications: {
        dailyReminders: true,
        mentorNudges: true,
        opportunityAlerts: true,
      },
      createdAt: new Date(today.getTime() - 14 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    savedCareerIds: ['data-science-applied-stats', 'software-engineering-ai'],
    exploredCareerIds: ['data-science-applied-stats', 'software-engineering-ai', 'quant-finance-economics'],
    compareCareerIds: ['data-science-applied-stats', 'software-engineering-ai'],
    savedOpportunityIds: ['opp-sample-1', 'opp-sample-5'],
    gamification: {
      xp: 245,
      pointsBalance: 245,
      completedChallengeIds: ['prog-quick-01', 'rev-quick-01', 'career-quick-01'],
      activeDates,
      currentStreak: streaks.currentStreak,
      longestStreak: Math.max(4, streaks.longestStreak),
      activities: [
        {
          id: 'act-demo-1',
          date: d1,
          timestamp: new Date(today.getTime() - 1 * 86400000).toISOString(),
          type: 'challenge',
          title: 'Completed: Clean Logic & Time Complexity',
          xpEarned: 45,
          challengeId: 'prog-quick-01',
        },
        {
          id: 'act-demo-2',
          date: d2,
          timestamp: new Date(today.getTime() - 2 * 86400000).toISOString(),
          type: 'challenge',
          title: 'Completed: Decoding Career Pathways',
          xpEarned: 40,
          challengeId: 'career-quick-01',
        },
        {
          id: 'act-demo-3',
          date: d3,
          timestamp: new Date(today.getTime() - 3 * 86400000).toISOString(),
          type: 'challenge',
          title: 'Completed: Active Recall & Exam Strategy',
          xpEarned: 35,
          challengeId: 'rev-quick-01',
        },
        {
          id: 'act-demo-4',
          date: d5,
          timestamp: new Date(today.getTime() - 5 * 86400000).toISOString(),
          type: 'career-explore',
          title: 'Explored: Data Science & Applied Statistics',
          xpEarned: 25,
        },
      ],
      unlockedBadgeIds: ['first-step', 'streak-3', 'path-explorer', 'portfolio-builder'],
      redemptions: [
        {
          id: 'red-demo-1',
          rewardId: 'reward-resource-pack',
          rewardTitle: 'Open-Access Study & Interview Prep Playbook (PDF)',
          pointsSpent: 80,
          redeemedAt: new Date(today.getTime() - 2 * 86400000).toISOString(),
          status: 'Demo Redeemed',
        },
      ],
      studyGoals: [
        {
          id: 'goal-demo-1',
          title: 'Compare Data Science vs. SWE prerequisites',
          targetDate: d0,
          completed: true,
          category: 'Career Clarity',
        },
        {
          id: 'goal-demo-2',
          title: 'Finish 2-minute Mathematics compounding challenge',
          targetDate: d0,
          completed: false,
          category: 'Daily Learning',
        },
        {
          id: 'goal-demo-3',
          title: 'Publish city transit exploratory notebook to Portfolio',
          targetDate: getLocalDateString(new Date(today.getTime() + 5 * 86400000)),
          completed: false,
          category: 'Portfolio',
        },
      ],
    },
    portfolio: [
      {
        id: 'port-demo-1',
        type: 'project',
        title: 'Bengaluru Bus Route Delay Explorer',
        organizationOrContext: 'Personal Data Project',
        date: '2026-10',
        description: 'Cleaned 18,000 public transit rows in Python and built peak-hour delay visualizations.',
        tags: ['Python', 'Pandas', 'Data Visualization'],
      },
      {
        id: 'port-demo-2',
        type: 'skill',
        title: 'Python, SQL & Statistical Thinking',
        organizationOrContext: 'Core Technical Stack',
        date: '2026-11',
        description: 'Applied in coursework and two exploratory notebooks; practicing hypothesis testing.',
        tags: ['Python', 'SQL', 'Statistics'],
      },
      {
        id: 'port-demo-3',
        type: 'competition',
        title: 'Campus Data & Policy Case Finalist',
        organizationOrContext: 'College Analytics Club',
        date: '2026-09',
        description: 'Placed top 5 among 42 teams analyzing local water conservation metrics.',
        tags: ['Case Study', 'Teamwork'],
      },
    ],
    mentorHistory: [
      {
        id: 'msg-demo-1',
        role: 'assistant',
        content:
          'Welcome back, Aarav! You are on a 3-day learning streak and have already explored 3 career branches. Since you are weighing **Data Science** against **Software Engineering**, would you like to compare their 2nd-year project paths or tackle today’s 2-minute Mathematics challenge?',
        timestamp: new Date(today.getTime() - 3600000).toISOString(),
        mode: 'demo-assistant',
        suggestedActions: [
          'Compare Data Science vs Software Engineering',
          'Suggest a 2nd-year portfolio project',
          'Help me plan this week’s study goals',
        ],
      },
    ],
    lastActiveDate: d0,
  };
}

