import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCareerOS, BADGES } from '../context/CareerOSContext';
import { AnimeCompanionCard } from '../components/AnimeCompanion';
import { CAREER_PATHWAYS } from '../data/careers';
import { LEARNING_CHALLENGES } from '../data/challenges';
import { getLevelInfo, getLocalDateString } from '../services/storage';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    companionMood,
    companionDialogue,
    companionMuted,
    companionBubbleDismissed,
    toggleCompanionMute,
    dismissCompanionBubble,
    restoreCompanionBubble,
    triggerCompanionEvent,
    addStudyGoal,
    toggleStudyGoal,
    askMentor,
  } = useCareerOS();

  const goalsRef = useRef<HTMLDivElement | null>(null);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const profile = state.profile;
  const levelInfo = getLevelInfo(state.gamification.xp);
  const todayStr = getLocalDateString();

  useEffect(() => {
    triggerCompanionEvent('DASHBOARD_OPEN');
  }, [triggerCompanionEvent]);

  // Recommend careers matching student's favourite subjects or interests
  const recommendedCareers = useMemo(() => {
    const subjects = new Set((profile?.favouriteSubjects || []).map((s) => s.toLowerCase()));
    const interests = new Set((profile?.interests || []).map((i) => i.toLowerCase()));
    return [...CAREER_PATHWAYS]
      .map((c) => {
        let score = 0;
        c.subjectTags.forEach((t) => {
          if (subjects.has(t.toLowerCase())) score += 2;
        });
        c.interestTags.forEach((t) => {
          if (interests.has(t.toLowerCase())) score += 2;
        });
        if (profile && c.suitableStages.includes(profile.educationalStage)) score += 1;
        return { career: c, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.career);
  }, [profile]);

  // Next uncompleted daily challenge
  const todaysChallenge = useMemo(() => {
    return (
      LEARNING_CHALLENGES.find(
        (c) => !state.gamification.completedChallengeIds.includes(c.id)
      ) || LEARNING_CHALLENGES[0]
    );
  }, [state.gamification.completedChallengeIds]);

  // Build 7-day activity chart data
  const weeklyChartData = useMemo(() => {
    const days: { day: string; xp: number; date: string }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dateStr = getLocalDateString(d);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const xp = state.gamification.activities
        .filter((a) => a.date === dateStr)
        .reduce((sum, a) => sum + a.xpEarned, 0);
      days.push({ day: label, xp, date: dateStr });
    }
    return days;
  }, [state.gamification.activities]);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    addStudyGoal({
      title: newGoalTitle.trim(),
      targetDate: todayStr,
      category: 'Personal Goal',
    });
    setNewGoalTitle('');
  };

  const handleCompanionQuickAction = (action: 'challenge' | 'goals' | 'careers' | 'mentor') => {
    if (action === 'challenge') navigate('/app/learn');
    else if (action === 'goals') goalsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (action === 'careers') navigate('/app/careers');
    else navigate('/app/mentor');
  };

  const completedToday = state.gamification.activeDates.includes(todayStr);

  return (
    <div className="space-y-7 animate-fade-in-up">
      {/* Greeting & Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
            Personal Workspace
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#252824] mt-1">
            Welcome back, {profile?.name || 'Explorer'}
          </h1>
          <p className="text-sm text-[#5C615A] mt-1">
            Goal focus:{' '}
            <span className="text-[#252824] font-medium">
              {profile?.careerAmbitions?.length
                ? profile.careerAmbitions.join(' · ')
                : 'Discovering aligned career branches'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl px-4 py-2.5 flex items-center gap-3">
            <Flame className="w-5 h-5 text-[#C78368]" />
            <div>
              <p className="text-xs text-[#5C615A]">Learning Streak</p>
              <p className="text-sm font-semibold">
                {state.gamification.currentStreak} days{' '}
                <span className="text-[11px] font-normal text-[#5C615A]">
                  ({completedToday ? 'Done today' : 'Pending today'})
                </span>
              </p>
            </div>
          </div>

          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl px-4 py-2.5 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-[#153D36]" />
            <div>
              <p className="text-xs text-[#5C615A]">Level {levelInfo.level} · {levelInfo.title}</p>
              <p className="text-sm font-semibold">{state.gamification.xp} XP · {state.gamification.pointsBalance} pts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Anime Companion + Today's Challenge */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <AnimeCompanionCard
            gender={profile?.companion || 'girl'}
            name={profile?.companionName}
            mood={companionMood}
            dialogue={companionDialogue}
            muted={companionMuted}
            bubbleDismissed={companionBubbleDismissed}
            onToggleMute={toggleCompanionMute}
            onDismissBubble={dismissCompanionBubble}
            onRestoreBubble={restoreCompanionBubble}
            onCharacterClick={() => triggerCompanionEvent('CHARACTER_CLICKED')}
            onQuickAction={handleCompanionQuickAction}
            onContinueConversation={() => navigate('/app/mentor')}
          />
        </div>

        <div className="lg:col-span-5 bg-[#153D36] text-[#F8F6EF] rounded-2xl p-5 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs text-[#A8B7A0] mb-2">
              <span className="uppercase tracking-wider font-semibold">Today’s 2-Min Challenge</span>
              <span>+{todaysChallenge.xpReward} XP</span>
            </div>
            <h3 className="font-serif text-xl font-semibold">{todaysChallenge.title}</h3>
            <p className="text-xs text-[#DCE3D7] mt-1.5 leading-relaxed">
              {todaysChallenge.description}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#F8F6EF]/15 flex items-center justify-between">
            <span className="text-xs text-[#A8B7A0]">
              {todaysChallenge.category} · {todaysChallenge.durationMinutes} min
            </span>
            <button
              onClick={() => navigate('/app/learn')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#F8F6EF] text-[#153D36] hover:bg-[#E9E2D5] transition-colors cursor-pointer"
            >
              Start Challenge <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Career Recommendations + Weekly Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-serif text-xl font-semibold">Recommended Career Branches</h2>
              <p className="text-xs text-[#5C615A]">
                Matched to your subjects ({profile?.favouriteSubjects.slice(0, 2).join(', ') || 'General'})
              </p>
            </div>
            <button
              onClick={() => navigate('/app/careers')}
              className="text-xs font-medium text-[#153D36] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Open Navigator <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recommendedCareers.map((career) => (
              <div
                key={career.id}
                onClick={() => navigate(`/app/careers?focus=${career.id}`)}
                className="p-4 rounded-xl border border-[#D9CFC0] bg-[#E9E2D5]/35 hover:bg-[#E9E2D5]/70 transition-colors cursor-pointer flex items-start justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-medium text-[#153D36]">{career.category}</span>
                  <h3 className="font-serif text-base font-semibold text-[#252824]">
                    {career.title}
                  </h3>
                  <p className="text-xs text-[#5C615A] mt-1 line-clamp-2">{career.overview}</p>
                </div>
                <Compass className="w-4 h-4 text-[#153D36] shrink-0 mt-1" />
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <div className="lg:col-span-5 bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="font-serif text-xl font-semibold">Weekly Learning Activity</h2>
            <p className="text-xs text-[#5C615A]">
              XP earned from genuine challenges, sessions & exploration
            </p>
          </div>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyChartData}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5C615A' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: '#E9E2D5' }}
                  contentStyle={{
                    backgroundColor: '#F8F6EF',
                    borderColor: '#D9CFC0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="xp" fill="#153D36" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Study Goals + Proactive Mentor + Recent Badges */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Study Goals */}
        <div ref={goalsRef} className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
              <Target className="w-4 h-4 text-[#153D36]" /> Upcoming Goals
            </h2>
          </div>
          <form onSubmit={handleAddGoal} className="flex gap-2">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Add a short goal..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-[#D9CFC0] bg-white/70 text-xs focus:outline-none focus:border-[#153D36]"
            />
            <button
              type="submit"
              className="p-1.5 rounded-lg bg-[#153D36] text-[#F8F6EF] cursor-pointer"
              aria-label="Add study goal"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {state.gamification.studyGoals.length === 0 ? (
              <p className="text-xs text-[#5C615A]">No goals yet. Add one small milestone above.</p>
            ) : (
              state.gamification.studyGoals.map((g) => (
                <button
                  key={g.id}
                  onClick={() => toggleStudyGoal(g.id)}
                  className="w-full text-left flex items-start gap-2.5 p-2 rounded-lg hover:bg-[#E9E2D5]/50 text-xs cursor-pointer"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      g.completed ? 'text-[#153D36]' : 'text-[#D9CFC0]'
                    }`}
                  />
                  <span className={g.completed ? 'line-through text-[#5C615A]' : 'text-[#252824]'}>
                    {g.title}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Proactive AI Mentor Suggestions */}
        <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 space-y-3">
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C78368]" /> Mentor Suggestions
          </h2>
          <p className="text-xs text-[#5C615A] leading-relaxed">
            Tap a contextual prompt to get tailored advice from your AI Mentor:
          </p>
          <div className="space-y-2">
            {[
              'Which 2 career paths fit my favourite subjects?',
              'Give me a calm 15-minute study plan for today',
              'What starter project should I add to my portfolio?',
            ].map((prompt) => (
              <button
                key={prompt}
                onClick={async () => {
                  await askMentor(prompt);
                  navigate('/app/mentor');
                }}
                className="w-full text-left text-xs px-3 py-2.5 rounded-xl border border-[#D9CFC0] bg-[#E9E2D5]/40 hover:bg-[#E9E2D5] transition-colors cursor-pointer"
              >
                “{prompt}”
              </button>
            ))}
          </div>
        </div>

        {/* Recent Badges */}
        <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 space-y-3">
          <h2 className="font-serif text-lg font-semibold flex items-center gap-2">
            <Award className="w-4 h-4 text-[#153D36]" /> Badges & Milestones
          </h2>
          <div className="space-y-2">
            {BADGES.slice(0, 4).map((b) => {
              const unlocked = state.gamification.unlockedBadgeIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                    unlocked
                      ? 'border-[#153D36]/30 bg-[#DCE3D7]/40 text-[#252824]'
                      : 'border-[#D9CFC0]/60 bg-white/40 text-[#5C615A] opacity-70'
                  }`}
                >
                  <div>
                    <p className="font-medium">{b.title}</p>
                    <p className="text-[11px]">{b.description}</p>
                  </div>
                  <span className="text-[10px] font-semibold uppercase">
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

