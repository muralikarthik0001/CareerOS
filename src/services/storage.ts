import {
  CareerOSState,
  GamificationState,
  StudentProfile,
} from '../types';

const STORAGE_KEY = 'careeros_state_v1';

/**
 * Returns local calendar date as YYYY-MM-DD (never UTC-shifted).
 */
export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateString(referenceDate: Date = new Date()): string {
  const prev = new Date(referenceDate);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateString(prev);
}

/**
 * Computes current and longest streak from sorted unique YYYY-MM-DD dates
 * where a meaningful learning action occurred (login alone never adds to activeDates).
 */
export function calculateStreaks(activeDates: string[], today: string = getLocalDateString()): {
  currentStreak: number;
  longestStreak: number;
} {
  if (!activeDates.length) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const uniqueSorted = Array.from(new Set(activeDates)).sort();
  const dateSet = new Set(uniqueSorted);

  // Longest streak across all history
  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueSorted.length; i++) {
    const prev = new Date(`${uniqueSorted[i - 1]}T00:00:00`);
    const curr = new Date(`${uniqueSorted[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  // Current streak: must include today or yesterday to still be active
  const yesterday = getYesterdayDateString(new Date(`${today}T00:00:00`));
  let anchor = '';
  if (dateSet.has(today)) {
    anchor = today;
  } else if (dateSet.has(yesterday)) {
    anchor = yesterday;
  } else {
    return { currentStreak: 0, longestStreak: longest };
  }

  let current = 0;
  const cursor = new Date(`${anchor}T00:00:00`);
  while (dateSet.has(getLocalDateString(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { currentStreak: current, longestStreak: Math.max(longest, current) };
}

export function getDaysSinceLastActivity(activeDates: string[], today: string = getLocalDateString()): number | null {
  if (!activeDates.length) return null;
  const latest = Array.from(new Set(activeDates)).sort().pop()!;
  const d1 = new Date(`${latest}T00:00:00`);
  const d2 = new Date(`${today}T00:00:00`);
  return Math.max(0, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const thresholds = [
    { level: 1, min: 0, title: 'Curious Explorer' },
    { level: 2, min: 150, title: 'Pathway Seeker' },
    { level: 3, min: 350, title: 'Skill Builder' },
    { level: 4, min: 650, title: 'Focused Scholar' },
    { level: 5, min: 1050, title: 'Career Architect' },
    { level: 6, min: 1600, title: 'Clarity Fellow' },
  ];

  let current = thresholds[0];
  let next = thresholds[1];
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i].min) {
      current = thresholds[i];
      next = thresholds[i + 1] || { level: current.level + 1, min: current.min + 600, title: 'Mastery' };
    }
  }

  const span = Math.max(1, next.min - current.min);
  const progressPercent = Math.min(100, Math.round(((xp - current.min) / span) * 100));

  return {
    level: current.level,
    title: current.title,
    currentLevelXp: current.min,
    nextLevelXp: next.min,
    progressPercent,
  };
}

export const defaultGamification: GamificationState = {
  xp: 0,
  pointsBalance: 0,
  completedChallengeIds: [],
  activeDates: [],
  currentStreak: 0,
  longestStreak: 0,
  activities: [],
  unlockedBadgeIds: [],
  redemptions: [],
  studyGoals: [],
};

export const defaultState: CareerOSState = {
  profile: null,
  savedCareerIds: [],
  exploredCareerIds: [],
  compareCareerIds: [],
  savedOpportunityIds: [],
  gamification: defaultGamification,
  portfolio: [],
  mentorHistory: [],
  lastActiveDate: null,
};

/**
 * Storage Service: currently backed by LocalStorage for zero-config prototype execution.
 * Structured as an async-friendly repository interface so Firebase Auth + Firestore
 * can be swapped in cleanly without changing UI components.
 */
export const storageService = {
  loadState(): CareerOSState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState;
      const parsed = JSON.parse(raw) as Partial<CareerOSState>;
      const activeDates = parsed.gamification?.activeDates || [];
      const streaks = calculateStreaks(activeDates);

      return {
        ...defaultState,
        ...parsed,
        gamification: {
          ...defaultGamification,
          ...(parsed.gamification || {}),
          currentStreak: streaks.currentStreak,
          longestStreak: Math.max(parsed.gamification?.longestStreak || 0, streaks.longestStreak),
        },
      };
    } catch {
      return defaultState;
    }
  },

  saveState(state: CareerOSState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist CareerOS state:', err);
    }
  },

  clearState(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error('Failed to clear CareerOS state:', err);
    }
  },

  hasExistingProfile(): boolean {
    const state = this.loadState();
    return Boolean(state.profile && state.profile.onboardingCompleted);
  },
};

export function createEmptyProfile(partial?: Partial<StudentProfile>): StudentProfile {
  const now = new Date().toISOString();
  return {
    id: `student_${Date.now()}`,
    name: '',
    ageRange: '18-21',
    country: 'India',
    region: 'Karnataka',
    educationalStage: 'undergraduate',
    currentClassOrYear: '2nd Year B.Tech / B.Sc',
    favouriteSubjects: [],
    interests: [],
    strengths: [],
    learningPreferences: ['Hands-on Projects'],
    careerAmbitions: [],
    currentChallenges: [],
    companion: 'girl',
    companionName: 'Aiko',
    examMode: false,
    onboardingCompleted: false,
    notifications: {
      dailyReminders: true,
      mentorNudges: true,
      opportunityAlerts: true,
    },
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

