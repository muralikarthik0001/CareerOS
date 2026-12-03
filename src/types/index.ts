export type EducationalStage =
  | 'school'
  | 'intermediate'
  | 'undergraduate'
  | 'postgraduate'
  | 'career-switcher';

export type CompanionGender = 'boy' | 'girl';

export type VoiceLanguage = 'en' | 'te' | 'hi';

export interface VoiceSettings {
  language: VoiceLanguage;
  autoSpeak: boolean;
  muted: boolean;
  rate: number; // 0.75 to 1.5
  volume: number; // 0 to 1
  preferredVoiceURIByGender: {
    girl: string | null;
    boy: string | null;
  };
}

export type CompanionMood =
  | 'idle'
  | 'happy'
  | 'excited'
  | 'focused'
  | 'thinking'
  | 'explaining'
  | 'listening'
  | 'resting'
  | 'encouraging'
  | 'celebrating'
  | 'supportive';

export type CompanionEventType =
  | 'DASHBOARD_OPEN'
  | 'CHALLENGE_COMPLETED'
  | 'XP_EARNED'
  | 'LEVEL_UP'
  | 'STREAK_MAINTAINED'
  | 'STREAK_AT_RISK'
  | 'CAREER_EXPLORED'
  | 'EXAM_MODE_TOGGLED'
  | 'SESSION_STARTED'
  | 'SESSION_COMPLETED'
  | 'REWARD_REDEEMED'
  | 'PORTFOLIO_UPDATED'
  | 'STRUGGLE_DETECTED'
  | 'CHARACTER_CLICKED';

export interface StudentProfile {
  id: string;
  name: string;
  ageRange: string;
  country: string;
  region: string;
  educationalStage: EducationalStage;
  currentClassOrYear: string;
  favouriteSubjects: string[];
  interests: string[];
  strengths: string[];
  learningPreferences: string[];
  careerAmbitions: string[];
  currentChallenges: string[];
  companion: CompanionGender;
  companionName: string;
  examMode: boolean;
  onboardingCompleted: boolean;
  isDemoProfile?: boolean;
  notifications: {
    dailyReminders: boolean;
    mentorNudges: boolean;
    opportunityAlerts: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CareerStageNode {
  step: string;
  title: string;
  details: string[];
}

export interface CareerPathway {
  id: string;
  title: string;
  category: string;
  interestTags: string[];
  subjectTags: string[];
  suitableStages: EducationalStage[];
  overview: string;
  whyMatch: string;
  relevantSubjects: string[];
  educationalQualifications: string;
  streamsAndCourses: string[];
  degreeOptions: string[];
  specializations: string[];
  entranceExams: {
    region: string;
    exams: string[];
    note: string;
  }[];
  eligibilityNote: string;
  requiredSkills: string[];
  recommendedProjects: string[];
  internshipOpportunities: string[];
  potentialJobRoles: string[];
  furtherEducation: string[];
  indicativeSalary: {
    region: string;
    entry: string;
    mid: string;
    note: string;
  }[];
  alternativeRoutes: string[];
  nextSteps: string[];
  references: { label: string; url: string }[];
  journeyMap: CareerStageNode[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningChallenge {
  id: string;
  title: string;
  category: 'Mathematics' | 'Programming' | 'Subject Revision' | 'Career Awareness' | 'Reasoning';
  durationMinutes: number;
  xpReward: number;
  difficulty: 'Foundation' | 'Intermediate' | 'Stretch';
  description: string;
  questions: QuizQuestion[];
}

export interface ActivityRecord {
  id: string;
  date: string; // YYYY-MM-DD local date
  timestamp: string;
  type: 'challenge' | 'revision' | 'session' | 'career-explore' | 'portfolio';
  title: string;
  xpEarned: number;
  challengeId?: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}

export interface RewardItem {
  id: string;
  title: string;
  category: 'Books' | 'Apparel' | 'Stationery' | 'Learning Resources' | 'Merchandise';
  pointsCost: number;
  description: string;
  demoStockNote: string;
  badgeTag?: string;
}

export interface RedemptionRecord {
  id: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  redeemedAt: string;
  status: 'Demo Redeemed';
}

export type PortfolioItemType =
  | 'project'
  | 'skill'
  | 'certification'
  | 'competition'
  | 'achievement'
  | 'course'
  | 'milestone';

export interface PortfolioItem {
  id: string;
  type: PortfolioItemType;
  title: string;
  organizationOrContext: string;
  date: string;
  description: string;
  tags: string[];
  link?: string;
}

export type OpportunityCategory =
  | 'Internships'
  | 'Scholarships'
  | 'Hackathons'
  | 'Workshops'
  | 'Online Courses'
  | 'Competitions'
  | 'Events';

export interface Opportunity {
  id: string;
  title: string;
  category: OpportunityCategory;
  organization: string;
  location: string;
  mode: 'Remote' | 'In-Person' | 'Hybrid';
  eligibility: string;
  summary: string;
  tags: string[];
  isSampleListing: boolean;
  sampleNote: string;
  referenceUrl?: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: 'live-gemini' | 'demo-assistant';
  suggestedActions?: string[];
}

export interface StudyGoal {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
  category: string;
}

export interface GamificationState {
  xp: number;
  pointsBalance: number; // spendable points in rewards
  completedChallengeIds: string[];
  activeDates: string[]; // YYYY-MM-DD dates where a meaningful learning action happened
  currentStreak: number;
  longestStreak: number;
  activities: ActivityRecord[];
  unlockedBadgeIds: string[];
  redemptions: RedemptionRecord[];
  studyGoals: StudyGoal[];
}

export interface CareerOSState {
  profile: StudentProfile | null;
  savedCareerIds: string[];
  exploredCareerIds: string[];
  compareCareerIds: string[];
  savedOpportunityIds: string[];
  gamification: GamificationState;
  portfolio: PortfolioItem[];
  mentorHistory: MentorMessage[];
  lastActiveDate: string | null;
}

