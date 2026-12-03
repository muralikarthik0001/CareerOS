import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityRecord,
  CareerOSState,
  CompanionEventType,
  CompanionMood,
  LearningChallenge,
  MentorMessage,
  PortfolioItem,
  RewardItem,
  StudentProfile,
  StudyGoal,
  VoiceLanguage,
  VoiceSettings,
} from '../types';
import {
  getVoicesForLanguage,
  loadVoiceSettings,
  pickBestVoiceForCharacter,
  sanitizeTextForSpeech,
  saveVoiceSettings,
  splitIntoSpeechChunks,
} from '../services/speech';
import {
  calculateStreaks,
  defaultState,
  getDaysSinceLastActivity,
  getLevelInfo,
  getLocalDateString,
  storageService,
} from '../services/storage';
import { buildDemoStudentState } from '../data/demoStudent';
import { BADGES } from '../data/challenges';
import { fetchMentorHealth, MentorHealthStatus, sendMentorMessage } from '../services/mentorApi';

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  text: string;
}

interface CareerOSContextValue {
  state: CareerOSState;
  mentorHealth: MentorHealthStatus;
  companionMood: CompanionMood;
  companionDialogue: string;
  companionMuted: boolean;
  companionBubbleDismissed: boolean;
  toggleCompanionMute: () => void;
  dismissCompanionBubble: () => void;
  restoreCompanionBubble: () => void;
  triggerCompanionEvent: (event: CompanionEventType, detail?: string) => void;
  askCompanionQuick: (question: string) => Promise<string>;
  setCompanionMoodOverride: (mood: CompanionMood | null, dialogue?: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, type?: ToastMessage['type']) => void;
  completeOnboarding: (profile: StudentProfile) => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  loadDemoStudent: (forceOverwrite?: boolean) => boolean;
  resetAllData: () => void;
  toggleSaveCareer: (careerId: string) => void;
  markCareerExplored: (careerId: string) => void;
  toggleCompareCareer: (careerId: string) => void;
  toggleSaveOpportunity: (oppId: string) => void;
  completeChallenge: (challenge: LearningChallenge, score: number, total: number) => { xpAwarded: number; alreadyCompleted: boolean };
  logLearningSession: (title: string, xp?: number) => void;
  redeemReward: (reward: RewardItem) => { ok: boolean; reason?: string };
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => void;
  updatePortfolioItem: (item: PortfolioItem) => void;
  deletePortfolioItem: (id: string) => void;
  addStudyGoal: (goal: Omit<StudyGoal, 'id' | 'completed'>) => void;
  toggleStudyGoal: (id: string) => void;
  deleteStudyGoal: (id: string) => void;
  askMentor: (message: string) => Promise<void>;
  isMentorLoading: boolean;
  clearMentorHistory: () => void;
  // Voice system
  speechSupported: boolean;
  voiceSettings: VoiceSettings;
  updateVoiceSettings: (updates: Partial<VoiceSettings>) => void;
  availableVoices: SpeechSynthesisVoice[];
  languageAvailability: Record<VoiceLanguage, boolean>;
  activeVoiceInfo: { voice: SpeechSynthesisVoice | null; exactLanguageMatch: boolean };
  speakingMessageId: string | null;
  isSpeaking: boolean;
  isSpeechPaused: boolean;
  speakMessage: (messageId: string, rawMarkdown: string) => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
  replaySpeech: () => void;
}

const CareerOSContext = createContext<CareerOSContextValue | null>(null);

function computeUnlockedBadges(state: CareerOSState): string[] {
  const unlocked = new Set(state.gamification.unlockedBadgeIds);
  if (state.gamification.completedChallengeIds.length >= 1) unlocked.add('first-step');
  if (state.gamification.longestStreak >= 3 || state.gamification.currentStreak >= 3) unlocked.add('streak-3');
  if (state.gamification.longestStreak >= 7 || state.gamification.currentStreak >= 7) unlocked.add('streak-7');
  if (state.exploredCareerIds.length >= 3) unlocked.add('path-explorer');
  if (state.portfolio.length >= 1) unlocked.add('portfolio-builder');
  if (state.gamification.xp >= 300) unlocked.add('xp-300');
  return Array.from(unlocked);
}

export const CareerOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CareerOSState>(() => storageService.loadState());
  const [mentorHealth, setMentorHealth] = useState<MentorHealthStatus>({
    ok: false,
    geminiConfigured: false,
    model: 'demo-assistant',
    mode: 'demo-assistant',
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isMentorLoading, setIsMentorLoading] = useState(false);
  const [moodOverride, setMoodOverride] = useState<{ mood: CompanionMood; dialogue?: string; expiresAt?: number } | null>(null);
  const [companionMuted, setCompanionMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('careeros_companion_muted') === 'true';
    } catch {
      return false;
    }
  });
  const [companionBubbleDismissed, setCompanionBubbleDismissed] = useState(false);
  const [lastProactiveAt, setLastProactiveAt] = useState<number>(0);

  // Voice Synthesis state
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => loadVoiceSettings());
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSpeechPaused, setIsSpeechPaused] = useState(false);
  const lastSpokenRef = useRef<{ id: string; text: string } | null>(null);
  const speechSessionRef = useRef<number>(0);

  useEffect(() => {
    saveVoiceSettings(voiceSettings);
  }, [voiceSettings]);

  useEffect(() => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    const syncVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) setAvailableVoices(list);
    };
    syncVoices();
    synth.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', syncVoices);
      synth.cancel();
    };
  }, [speechSupported]);

  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsSpeechPaused(false);
    setSpeakingMessageId(null);
  }, [speechSupported]);

  const updateVoiceSettings = useCallback(
    (updates: Partial<VoiceSettings>) => {
      setVoiceSettings((prev) => {
        const next: VoiceSettings = {
          ...prev,
          ...updates,
          preferredVoiceURIByGender: {
            ...prev.preferredVoiceURIByGender,
            ...(updates.preferredVoiceURIByGender || {}),
          },
        };
        if (next.muted) {
          stopSpeech();
        }
        return next;
      });
    },
    [stopSpeech]
  );

  const companionGender = state.profile?.companion || 'girl';
  const languageAvailability = useMemo<Record<VoiceLanguage, boolean>>(
    () => ({
      en: getVoicesForLanguage(availableVoices, 'en').length > 0,
      te: getVoicesForLanguage(availableVoices, 'te').length > 0,
      hi: getVoicesForLanguage(availableVoices, 'hi').length > 0,
    }),
    [availableVoices]
  );

  const activeVoiceInfo = useMemo(
    () =>
      pickBestVoiceForCharacter(
        availableVoices,
        voiceSettings.language,
        companionGender,
        voiceSettings.preferredVoiceURIByGender[companionGender]
      ),
    [availableVoices, companionGender, voiceSettings.language, voiceSettings.preferredVoiceURIByGender]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((text: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const speakMessage = useCallback(
    (messageId: string, rawMarkdown: string) => {
      if (!speechSupported) {
        notify('Browser speech synthesis is not supported in this browser.', 'warning');
        return;
      }
      if (voiceSettings.muted) {
        notify('Voice is currently muted. Unmute in Voice Settings to listen.', 'info');
        return;
      }

      const clean = sanitizeTextForSpeech(rawMarkdown);
      if (!clean) return;

      const chunks = splitIntoSpeechChunks(clean);
      if (!chunks.length) return;

      const synth = window.speechSynthesis;
      synth.cancel();
      const sessionId = ++speechSessionRef.current;
      lastSpokenRef.current = { id: messageId, text: rawMarkdown };

      setSpeakingMessageId(messageId);
      setIsSpeaking(true);
      setIsSpeechPaused(false);

      const { voice } = activeVoiceInfo;
      const pitch = companionGender === 'girl' ? 1.06 : 0.94;

      const speakChunk = (idx: number) => {
        if (speechSessionRef.current !== sessionId) return;
        if (idx >= chunks.length) {
          setIsSpeaking(false);
          setIsSpeechPaused(false);
          setSpeakingMessageId(null);
          return;
        }

        const utt = new SpeechSynthesisUtterance(chunks[idx]);
        if (voice) {
          utt.voice = voice;
          utt.lang = voice.lang;
        } else {
          utt.lang = voiceSettings.language === 'te' ? 'te-IN' : voiceSettings.language === 'hi' ? 'hi-IN' : 'en-US';
        }
        utt.rate = voiceSettings.rate;
        utt.volume = voiceSettings.volume;
        utt.pitch = pitch;

        utt.onend = () => {
          if (speechSessionRef.current === sessionId) {
            speakChunk(idx + 1);
          }
        };
        utt.onerror = () => {
          if (speechSessionRef.current === sessionId) {
            setIsSpeaking(false);
            setIsSpeechPaused(false);
            setSpeakingMessageId(null);
          }
        };

        synth.speak(utt);
      };

      speakChunk(0);
    },
    [activeVoiceInfo, companionGender, notify, speechSupported, voiceSettings.language, voiceSettings.muted, voiceSettings.rate, voiceSettings.volume]
  );

  const pauseSpeech = useCallback(() => {
    if (!speechSupported || !isSpeaking) return;
    window.speechSynthesis.pause();
    setIsSpeechPaused(true);
  }, [isSpeaking, speechSupported]);

  const resumeSpeech = useCallback(() => {
    if (!speechSupported || !isSpeaking) return;
    window.speechSynthesis.resume();
    setIsSpeechPaused(false);
  }, [isSpeaking, speechSupported]);

  const replaySpeech = useCallback(() => {
    if (!lastSpokenRef.current) return;
    speakMessage(lastSpokenRef.current.id, lastSpokenRef.current.text);
  }, [speakMessage]);

  useEffect(() => {
    storageService.saveState(state);
  }, [state]);

  useEffect(() => {
    let active = true;
    let retryTimer: ReturnType<typeof setTimeout>;
    const checkHealth = async () => {
      const health = await fetchMentorHealth();
      if (!active) return;
      setMentorHealth(health);
      if (!health.ok) {
        retryTimer = setTimeout(checkHealth, 3000);
      }
    };
    checkHealth();
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, []);

  const setCompanionMoodOverride = useCallback((mood: CompanionMood | null, dialogue?: string) => {
    if (!mood) {
      setMoodOverride(null);
    } else {
      setMoodOverride({ mood, dialogue, expiresAt: Date.now() + 9500 });
      setCompanionBubbleDismissed(false);
    }
  }, []);

  // Automatically decay temporary reactions back to natural idle/ambient state
  useEffect(() => {
    if (!moodOverride?.expiresAt) return;
    const delay = Math.max(500, moodOverride.expiresAt - Date.now());
    const timer = setTimeout(() => {
      setMoodOverride(null);
    }, delay);
    return () => clearTimeout(timer);
  }, [moodOverride]);

  const toggleCompanionMute = useCallback(() => {
    setCompanionMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('careeros_companion_muted', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const dismissCompanionBubble = useCallback(() => {
    setCompanionBubbleDismissed(true);
  }, []);

  const restoreCompanionBubble = useCallback(() => {
    setCompanionBubbleDismissed(false);
  }, []);

  const triggerCompanionEvent = useCallback(
    (event: CompanionEventType, detail?: string) => {
      const name = state.profile?.name || 'there';
      const now = Date.now();
      const isAmbientNudge = event === 'DASHBOARD_OPEN' || event === 'STREAK_AT_RISK';
      if (isAmbientNudge && now - lastProactiveAt < 45000) {
        return;
      }
      if (isAmbientNudge) {
        setLastProactiveAt(now);
      }

      switch (event) {
        case 'DASHBOARD_OPEN': {
          const today = getLocalDateString();
          const hasToday = state.gamification.activeDates.includes(today);
          if (!hasToday && state.gamification.currentStreak > 0 && !state.profile?.examMode) {
            setCompanionMoodOverride(
              'encouraging',
              `Hey ${name}! Let's complete a quick 2-minute activity to keep your ${state.gamification.currentStreak}-day streak alive!`
            );
          } else {
            setCompanionMoodOverride('happy', `Hey ${name}! Ready to make some progress today?`);
          }
          break;
        }
        case 'CHALLENGE_COMPLETED':
          setCompanionMoodOverride('excited', detail || `You did it, ${name}! I'm proud of your progress!`);
          break;
        case 'XP_EARNED':
          setCompanionMoodOverride('happy', detail || `Nice! Every bit of practice compounds.`);
          break;
        case 'LEVEL_UP':
          setCompanionMoodOverride('celebrating', detail || `Level up! Your consistency is paying off, ${name}!`);
          break;
        case 'STREAK_MAINTAINED':
          setCompanionMoodOverride('celebrating', detail || `Streak alive! Keeping up this rhythm is huge.`);
          break;
        case 'STREAK_AT_RISK':
          setCompanionMoodOverride('encouraging', `Let's complete a quick 2-minute activity to keep your streak alive!`);
          break;
        case 'CAREER_EXPLORED':
          setCompanionMoodOverride('thinking', detail ? `Interesting choice: ${detail}. Want to compare it with another path?` : `Exploring new branches? Let's see which skills overlap!`);
          break;
        case 'EXAM_MODE_TOGGLED': {
          const nextExam = detail ? detail === 'on' : !state.profile?.examMode;
          setCompanionMoodOverride(
            nextExam ? 'focused' : 'happy',
            nextExam
              ? `Exam mode on. Shall we plan today's calm revision?`
              : `Exam mode off—back to open exploration whenever you're ready!`
          );
          break;
        }
        case 'SESSION_STARTED':
          setCompanionMoodOverride('focused', detail || `Focus mode engaged. Take it one step at a time—I'm right here.`);
          break;
        case 'SESSION_COMPLETED':
          setCompanionMoodOverride('excited', detail || `Great study session! Your future self will thank you.`);
          break;
        case 'REWARD_REDEEMED':
          setCompanionMoodOverride('celebrating', detail || `Enjoy your reward! You earned those points.`);
          break;
        case 'PORTFOLIO_UPDATED':
          setCompanionMoodOverride('happy', detail || `Proof of work logged! Your portfolio is getting stronger.`);
          break;
        case 'STRUGGLE_DETECTED':
          setCompanionMoodOverride('supportive', detail || `It's okay if that felt tricky. Want to break it down together?`);
          break;
        case 'CHARACTER_CLICKED': {
          const lines = [
            { mood: 'happy' as CompanionMood, text: `I'm right here with you, ${name}. Want to tackle a 2-minute challenge?` },
            { mood: 'encouraging' as CompanionMood, text: `Small steps beat burnout. Need help picking what to learn next?` },
            { mood: 'thinking' as CompanionMood, text: `Curious about a career branch or study plan? Ask me anything!` },
          ];
          const pick = lines[Math.floor(Math.random() * lines.length)];
          setCompanionMoodOverride(pick.mood, pick.text);
          break;
        }
      }
    },
    [lastProactiveAt, setCompanionMoodOverride, state.profile?.examMode, state.profile?.name]
  );

  const completeOnboarding = useCallback(
    (profile: StudentProfile) => {
      const completed: StudentProfile = {
        ...profile,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        profile: completed,
        lastActiveDate: getLocalDateString(),
      }));
      notify(`Welcome to CareerOS, ${completed.name}! Your personalized workspace is ready.`, 'success');
    },
    [notify]
  );

  const updateProfile = useCallback(
    (updates: Partial<StudentProfile>) => {
      setState((prev) => {
        if (!prev.profile) return prev;
        return {
          ...prev,
          profile: {
            ...prev.profile,
            ...updates,
            updatedAt: new Date().toISOString(),
          },
        };
      });
      notify('Profile preferences saved.', 'success');
    },
    [notify]
  );

  const loadDemoStudent = useCallback(
    (forceOverwrite = false): boolean => {
      if (state.profile?.onboardingCompleted && !state.profile.isDemoProfile && !forceOverwrite) {
        return false;
      }
      const demo = buildDemoStudentState();
      setState(demo);
      setMoodOverride({
        mood: 'happy',
        dialogue: `Demo profile loaded for ${demo.profile?.name}. Explore pathways, complete today's challenge, or chat with the AI Mentor!`,
      });
      notify('Loaded demo student profile: Aarav Menon.', 'success');
      return true;
    },
    [notify, state.profile]
  );

  const resetAllData = useCallback(() => {
    storageService.clearState();
    setState(defaultState);
    setMoodOverride(null);
    notify('All local CareerOS data has been reset.', 'info');
  }, [notify]);

  const toggleSaveCareer = useCallback(
    (careerId: string) => {
      setState((prev) => {
        const exists = prev.savedCareerIds.includes(careerId);
        const nextSaved = exists
          ? prev.savedCareerIds.filter((id) => id !== careerId)
          : [...prev.savedCareerIds, careerId];
        return { ...prev, savedCareerIds: nextSaved };
      });
    },
    []
  );

  const markCareerExplored = useCallback((careerId: string) => {
    setState((prev) => {
      if (prev.exploredCareerIds.includes(careerId)) return prev;
      const nextExplored = [...prev.exploredCareerIds, careerId];
      const nextState: CareerOSState = {
        ...prev,
        exploredCareerIds: nextExplored,
      };
      nextState.gamification = {
        ...prev.gamification,
        unlockedBadgeIds: computeUnlockedBadges(nextState),
      };
      return nextState;
    });
  }, []);

  const toggleCompareCareer = useCallback(
    (careerId: string) => {
      setState((prev) => {
        const exists = prev.compareCareerIds.includes(careerId);
        if (exists) {
          return { ...prev, compareCareerIds: prev.compareCareerIds.filter((id) => id !== careerId) };
        }
        if (prev.compareCareerIds.length >= 3) {
          notify('You can compare up to 3 career pathways at once.', 'warning');
          return prev;
        }
        return { ...prev, compareCareerIds: [...prev.compareCareerIds, careerId] };
      });
    },
    [notify]
  );

  const toggleSaveOpportunity = useCallback((oppId: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(oppId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== oppId)
          : [...prev.savedOpportunityIds, oppId],
      };
    });
  }, []);

  const completeChallenge = useCallback(
    (challenge: LearningChallenge, score: number, total: number) => {
      const alreadyCompleted = state.gamification.completedChallengeIds.includes(challenge.id);
      if (alreadyCompleted) {
        notify('Challenge reviewed! (XP is awarded once per challenge to keep progress fair.)', 'info');
        return { xpAwarded: 0, alreadyCompleted: true };
      }

      const today = getLocalDateString();
      const xpAwarded = challenge.xpReward;
      const activity: ActivityRecord = {
        id: `act_${Date.now()}`,
        date: today,
        timestamp: new Date().toISOString(),
        type: 'challenge',
        title: `Completed: ${challenge.title} (${score}/${total})`,
        xpEarned: xpAwarded,
        challengeId: challenge.id,
      };

      setState((prev) => {
        const nextActiveDates = Array.from(new Set([...prev.gamification.activeDates, today]));
        const streaks = calculateStreaks(nextActiveDates, today);
        const nextXp = prev.gamification.xp + xpAwarded;
        const prevLevel = getLevelInfo(prev.gamification.xp).level;
        const nextLevel = getLevelInfo(nextXp).level;

        const nextState: CareerOSState = {
          ...prev,
          lastActiveDate: today,
          gamification: {
            ...prev.gamification,
            xp: nextXp,
            pointsBalance: prev.gamification.pointsBalance + xpAwarded,
            completedChallengeIds: [...prev.gamification.completedChallengeIds, challenge.id],
            activeDates: nextActiveDates,
            currentStreak: streaks.currentStreak,
            longestStreak: Math.max(prev.gamification.longestStreak, streaks.longestStreak),
            activities: [activity, ...prev.gamification.activities],
          },
        };
        const unlocked = computeUnlockedBadges(nextState);
        nextState.gamification.unlockedBadgeIds = unlocked;

        if (nextLevel > prevLevel) {
          setMoodOverride({
            mood: 'celebrating',
            dialogue: `Milestone reached! You leveled up to Level ${nextLevel} (${getLevelInfo(nextXp).title})!`,
          });
        } else {
          setMoodOverride({
            mood: 'happy',
            dialogue: `Great work finishing "${challenge.title}"! +${xpAwarded} XP earned and your learning streak is active.`,
          });
        }

        return nextState;
      });

      notify(`+${xpAwarded} XP earned for "${challenge.title}"!`, 'success');
      return { xpAwarded, alreadyCompleted: false };
    },
    [notify, state.gamification.completedChallengeIds]
  );

  const logLearningSession = useCallback(
    (title: string, xp = 25) => {
      const today = getLocalDateString();
      const activity: ActivityRecord = {
        id: `act_${Date.now()}`,
        date: today,
        timestamp: new Date().toISOString(),
        type: 'session',
        title,
        xpEarned: xp,
      };
      setState((prev) => {
        const nextActiveDates = Array.from(new Set([...prev.gamification.activeDates, today]));
        const streaks = calculateStreaks(nextActiveDates, today);
        const nextState: CareerOSState = {
          ...prev,
          lastActiveDate: today,
          gamification: {
            ...prev.gamification,
            xp: prev.gamification.xp + xp,
            pointsBalance: prev.gamification.pointsBalance + xp,
            activeDates: nextActiveDates,
            currentStreak: streaks.currentStreak,
            longestStreak: Math.max(prev.gamification.longestStreak, streaks.longestStreak),
            activities: [activity, ...prev.gamification.activities],
          },
        };
        nextState.gamification.unlockedBadgeIds = computeUnlockedBadges(nextState);
        return nextState;
      });
      setMoodOverride({
        mood: 'excited',
        dialogue: `Logged "${title}" (+${xp} XP). Small consistent sessions compound fast!`,
      });
      notify(`Session logged (+${xp} XP).`, 'success');
    },
    [notify]
  );

  const redeemReward = useCallback(
    (reward: RewardItem): { ok: boolean; reason?: string } => {
      if (state.gamification.redemptions.some((r) => r.rewardId === reward.id)) {
        return { ok: false, reason: 'This demonstration reward has already been redeemed.' };
      }
      if (state.gamification.pointsBalance < reward.pointsCost) {
        return { ok: false, reason: 'Insufficient points balance.' };
      }

      setState((prev) => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          pointsBalance: prev.gamification.pointsBalance - reward.pointsCost,
          redemptions: [
            {
              id: `red_${Date.now()}`,
              rewardId: reward.id,
              rewardTitle: reward.title,
              pointsSpent: reward.pointsCost,
              redeemedAt: new Date().toISOString(),
              status: 'Demo Redeemed',
            },
            ...prev.gamification.redemptions,
          ],
        },
      }));
      setMoodOverride({
        mood: 'celebrating',
        dialogue: `You redeemed "${reward.title}" in the demo marketplace! Keep building your momentum.`,
      });
      notify(`Demo reward redeemed: ${reward.title}`, 'success');
      return { ok: true };
    },
    [notify, state.gamification.pointsBalance, state.gamification.redemptions]
  );

  const addPortfolioItem = useCallback(
    (item: Omit<PortfolioItem, 'id'>) => {
      const newItem: PortfolioItem = { ...item, id: `port_${Date.now()}` };
      setState((prev) => {
        const nextState: CareerOSState = {
          ...prev,
          portfolio: [newItem, ...prev.portfolio],
        };
        nextState.gamification = {
          ...prev.gamification,
          unlockedBadgeIds: computeUnlockedBadges(nextState),
        };
        return nextState;
      });
      notify(`Added "${item.title}" to your Portfolio.`, 'success');
    },
    [notify]
  );

  const updatePortfolioItem = useCallback(
    (item: PortfolioItem) => {
      setState((prev) => ({
        ...prev,
        portfolio: prev.portfolio.map((p) => (p.id === item.id ? item : p)),
      }));
      notify(`Updated "${item.title}".`, 'success');
    },
    [notify]
  );

  const deletePortfolioItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        portfolio: prev.portfolio.filter((p) => p.id !== id),
      }));
      notify('Portfolio item removed.', 'info');
    },
    [notify]
  );

  const addStudyGoal = useCallback(
    (goal: Omit<StudyGoal, 'id' | 'completed'>) => {
      setState((prev) => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          studyGoals: [
            { ...goal, id: `goal_${Date.now()}`, completed: false },
            ...prev.gamification.studyGoals,
          ],
        },
      }));
      notify('Study goal added.', 'success');
    },
    [notify]
  );

  const toggleStudyGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        studyGoals: prev.gamification.studyGoals.map((g) =>
          g.id === id ? { ...g, completed: !g.completed } : g
        ),
      },
    }));
  }, []);

  const deleteStudyGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        studyGoals: prev.gamification.studyGoals.filter((g) => g.id !== id),
      },
    }));
  }, []);

  const askMentor = useCallback(
    async (message: string) => {
      const trimmed = message.trim();
      if (!trimmed) return;

      const userMsg: MentorMessage = {
        id: `msg_u_${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
        mode: mentorHealth.mode,
      };

      setState((prev) => ({
        ...prev,
        mentorHistory: [...prev.mentorHistory, userMsg],
      }));
      setIsMentorLoading(true);
      setMoodOverride({ mood: 'thinking', dialogue: 'Thinking through your question carefully...' });

      // Cancel any previous speech when starting a new mentor request
      stopSpeech();

      const contextSummary = `XP: ${state.gamification.xp}, Streak: ${state.gamification.currentStreak} days, Saved Careers: ${state.savedCareerIds.join(', ') || 'none yet'}, Portfolio Items: ${state.portfolio.length}`;

      const result = await sendMentorMessage({
        message: trimmed,
        profile: state.profile,
        contextSummary,
        history: state.mentorHistory,
        preferredLanguage: voiceSettings.language,
      });
      if (result.mode === 'live-gemini') {
        setMentorHealth((prev) => ({ ...prev, ok: true, geminiConfigured: true, mode: 'live-gemini' }));
      }

      const assistantMsg: MentorMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content: result.reply,
        timestamp: new Date().toISOString(),
        mode: result.mode,
        suggestedActions: result.suggestedActions,
      };

      setState((prev) => ({
        ...prev,
        mentorHistory: [...prev.mentorHistory, assistantMsg],
      }));
      setIsMentorLoading(false);
      setMoodOverride({
        mood: 'explaining',
        dialogue: 'Here is my full guidance—take a look below and let me know what you want to unpack next.',
        expiresAt: Date.now() + 9500,
      });

      if (voiceSettings.autoSpeak && !voiceSettings.muted) {
        speakMessage(assistantMsg.id, assistantMsg.content);
      }
    },
    [mentorHealth.mode, speakMessage, state.gamification.currentStreak, state.gamification.xp, state.mentorHistory, state.portfolio.length, state.profile, state.savedCareerIds, stopSpeech, voiceSettings.autoSpeak, voiceSettings.language, voiceSettings.muted]
  );

  const askCompanionQuick = useCallback(
    async (question: string): Promise<string> => {
      await askMentor(question);
      return '';
    },
    [askMentor]
  );

  const clearMentorHistory = useCallback(() => {
    setState((prev) => ({ ...prev, mentorHistory: [] }));
    notify('Mentor conversation cleared.', 'info');
  }, [notify]);

  const { companionMood, companionDialogue } = useMemo(() => {
    if (moodOverride) {
      return {
        companionMood: moodOverride.mood,
        companionDialogue: moodOverride.dialogue || 'Ready to explore with you!',
      };
    }

    const name = state.profile?.name || 'there';
    const daysSince = getDaysSinceLastActivity(state.gamification.activeDates);

    if (state.profile?.examMode) {
      return {
        companionMood: 'focused' as CompanionMood,
        companionDialogue: `Exam mode is active, ${name}. Let's stick to calm 2-minute active recall sessions today—no cramming pressure.`,
      };
    }

    if (daysSince !== null && daysSince >= 2) {
      return {
        companionMood: 'encouraging' as CompanionMood,
        companionDialogue: `Welcome back, ${name}. Missing a couple of days happens to everyone—one 2-minute challenge restarts your rhythm right away.`,
      };
    }

    if (state.exploredCareerIds.length === 0) {
      return {
        companionMood: 'thinking' as CompanionMood,
        companionDialogue: `Hi ${name}! You haven't explored a career branch yet. Want to see how your favourite subjects map to real pathways?`,
      };
    }

    if (state.gamification.currentStreak >= 3) {
      return {
        companionMood: 'celebrating' as CompanionMood,
        companionDialogue: `${state.gamification.currentStreak}-day learning streak, ${name}! Your consistency is quietly building real clarity.`,
      };
    }

    return {
      companionMood: 'idle' as CompanionMood,
      companionDialogue: `Good to see you, ${name}. Ready for today's 2-minute challenge or a quick look at your saved career paths?`,
    };
  }, [moodOverride, state.exploredCareerIds.length, state.gamification.activeDates, state.gamification.currentStreak, state.profile]);

  const value: CareerOSContextValue = {
    state,
    mentorHealth,
    companionMood,
    companionDialogue,
    companionMuted,
    companionBubbleDismissed,
    toggleCompanionMute,
    dismissCompanionBubble,
    restoreCompanionBubble,
    triggerCompanionEvent,
    askCompanionQuick,
    setCompanionMoodOverride,
    toasts,
    dismissToast,
    notify,
    completeOnboarding,
    updateProfile,
    loadDemoStudent,
    resetAllData,
    toggleSaveCareer,
    markCareerExplored,
    toggleCompareCareer,
    toggleSaveOpportunity,
    completeChallenge,
    logLearningSession,
    redeemReward,
    addPortfolioItem,
    updatePortfolioItem,
    deletePortfolioItem,
    addStudyGoal,
    toggleStudyGoal,
    deleteStudyGoal,
    askMentor,
    isMentorLoading,
    clearMentorHistory,
    speechSupported,
    voiceSettings,
    updateVoiceSettings,
    availableVoices,
    languageAvailability,
    activeVoiceInfo,
    speakingMessageId,
    isSpeaking,
    isSpeechPaused,
    speakMessage,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    replaySpeech,
  };

  return <CareerOSContext.Provider value={value}>{children}</CareerOSContext.Provider>;
};

export function useCareerOS(): CareerOSContextValue {
  const ctx = useContext(CareerOSContext);
  if (!ctx) throw new Error('useCareerOS must be used within CareerOSProvider');
  return ctx;
}

export { BADGES };

