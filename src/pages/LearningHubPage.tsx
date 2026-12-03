import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  History,
  Play,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { LEARNING_CHALLENGES } from '../data/challenges';
import { useCareerOS } from '../context/CareerOSContext';
import { LearningChallenge } from '../types';

export const LearningHubPage: React.FC = () => {
  const { state, completeChallenge, logLearningSession, triggerCompanionEvent } = useCareerOS();
  const [activeChallenge, setActiveChallenge] = useState<LearningChallenge | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submittedOption, setSubmittedOption] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [customSessionTitle, setCustomSessionTitle] = useState('');

  const startChallenge = (challenge: LearningChallenge) => {
    setActiveChallenge(challenge);
    setQIndex(0);
    setSelectedOption(null);
    setSubmittedOption(false);
    setScore(0);
    setFinished(false);
    triggerCompanionEvent('SESSION_STARTED', `Starting "${challenge.title}"! Take your time and trust your reasoning.`);
  };

  const handleSubmitAnswer = () => {
    if (!activeChallenge || selectedOption === null || submittedOption) return;
    const currentQ = activeChallenge.questions[qIndex];
    const isCorrect = selectedOption === currentQ.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
    } else {
      triggerCompanionEvent('STRUGGLE_DETECTED', `Tricky one! Read the explanation below—every mistake sharpens your intuition.`);
    }
    setSubmittedOption(true);
  };

  const handleNextQuestion = () => {
    if (!activeChallenge) return;
    if (qIndex + 1 < activeChallenge.questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
      setSubmittedOption(false);
    } else {
      setFinished(true);
      completeChallenge(activeChallenge, score, activeChallenge.questions.length);
    }
  };

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSessionTitle.trim()) return;
    logLearningSession(`Study Session: ${customSessionTitle.trim()}`, 25);
    setCustomSessionTitle('');
  };

  return (
    <div className="space-y-7 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
            Micro-Learning & Consistency
          </p>
          <h1 className="font-serif text-3xl font-semibold mt-1">Learning Hub</h1>
          <p className="text-sm text-[#5C615A] mt-1">
            1–2 minute challenges you can complete even during busy exam weeks. Only real completed
            learning advances your streak.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-[#F8F6EF] border border-[#D9CFC0] flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#C78368]" />
            <span>
              <strong>{state.gamification.currentStreak}d</strong> streak (Best:{' '}
              {state.gamification.longestStreak}d)
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#F8F6EF] border border-[#D9CFC0] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#153D36]" />
            <span>
              <strong>{state.gamification.completedChallengeIds.length}</strong>/
              {LEARNING_CHALLENGES.length} completed
            </span>
          </div>
        </div>
      </div>

      {/* Active Quiz Modal / Panel */}
      {activeChallenge && (
        <div className="bg-[#F8F6EF] border-2 border-[#153D36] rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#D9CFC0] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C78368]">
                {activeChallenge.category} · +{activeChallenge.xpReward} XP
              </span>
              <h2 className="font-serif text-2xl font-semibold">{activeChallenge.title}</h2>
            </div>
            <button
              onClick={() => setActiveChallenge(null)}
              className="text-xs px-3 py-1.5 rounded-lg border border-[#D9CFC0] hover:bg-[#E9E2D5] cursor-pointer"
            >
              Close
            </button>
          </div>

          {!finished ? (
            (() => {
              const q = activeChallenge.questions[qIndex];
              return (
                <div className="space-y-4">
                  <p className="text-xs text-[#5C615A]">
                    Question {qIndex + 1} of {activeChallenge.questions.length}
                  </p>
                  <p className="text-base font-medium text-[#252824]">{q.prompt}</p>

                  <div className="space-y-2.5">
                    {q.options.map((opt, idx) => {
                      const isSelected = selectedOption === idx;
                      const isCorrect = idx === q.correctIndex;
                      let style = 'border-[#D9CFC0] bg-white/70 hover:bg-[#E9E2D5]/50';
                      if (submittedOption) {
                        if (isCorrect) style = 'border-[#153D36] bg-[#DCE3D7]/60 text-[#153D36] font-medium';
                        else if (isSelected && !isCorrect) style = 'border-[#C78368] bg-[#F3E5DE] text-[#7A3E26]';
                      } else if (isSelected) {
                        style = 'border-[#153D36] bg-[#DCE3D7]/40';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submittedOption}
                          onClick={() => setSelectedOption(idx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-sm flex items-center justify-between transition-colors cursor-pointer ${style}`}
                        >
                          <span>{opt}</span>
                          {submittedOption && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#153D36] shrink-0" />}
                          {submittedOption && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-[#C78368] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {submittedOption && (
                    <div className="p-4 rounded-xl bg-[#E9E2D5]/65 border border-[#D9CFC0] text-xs leading-relaxed text-[#252824]">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    {!submittedOption ? (
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={selectedOption === null}
                        className="px-5 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium disabled:opacity-50 cursor-pointer"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="px-5 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium cursor-pointer"
                      >
                        {qIndex + 1 < activeChallenge.questions.length ? 'Next Question' : 'Finish Challenge'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="text-center py-6 space-y-3">
              <Sparkles className="w-8 h-8 text-[#C78368] mx-auto" />
              <h3 className="font-serif text-2xl font-semibold">
                Challenge Complete — {score}/{activeChallenge.questions.length} Correct
              </h3>
              <p className="text-sm text-[#5C615A]">
                Your progress and streak have been updated. You can review any challenge anytime.
              </p>
              <button
                onClick={() => setActiveChallenge(null)}
                className="px-5 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium cursor-pointer"
              >
                Back to Learning Hub
              </button>
            </div>
          )}
        </div>
      )}

      {/* Challenge Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {LEARNING_CHALLENGES.map((ch) => {
          const done = state.gamification.completedChallengeIds.includes(ch.id);
          return (
            <div
              key={ch.id}
              className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E9E2D5] text-[#252824] font-medium">
                    {ch.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#5C615A]">
                    <Clock className="w-3.5 h-3.5" /> {ch.durationMinutes} min
                  </span>
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#252824]">{ch.title}</h3>
                <p className="text-xs text-[#5C615A] mt-1.5 leading-relaxed">{ch.description}</p>
              </div>

              <div className="pt-3 border-t border-[#D9CFC0]/80 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#153D36]">
                  {done ? 'Completed ✓' : `+${ch.xpReward} XP`}
                </span>
                <button
                  onClick={() => startChallenge(ch)}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl cursor-pointer transition-colors ${
                    done
                      ? 'border border-[#D9CFC0] text-[#252824] hover:bg-[#E9E2D5]'
                      : 'bg-[#153D36] text-[#F8F6EF] hover:bg-[#1F534A]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  {done ? 'Review' : 'Start'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Log Revision Session + Activity History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#153D36]" /> Log a Focused Study Session
          </h2>
          <p className="text-xs text-[#5C615A] leading-relaxed">
            Revised a chapter or practiced problems offline? Log it honestly to earn +25 XP and
            count toward today’s learning streak.
          </p>
          <form onSubmit={handleLogSession} className="space-y-3">
            <input
              type="text"
              value={customSessionTitle}
              onChange={(e) => setCustomSessionTitle(e.target.value)}
              placeholder="e.g., Linear Algebra Eigenvalues Revision (20m)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
            />
            <button
              type="submit"
              disabled={!customSessionTitle.trim()}
              className="w-full py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium disabled:opacity-50 cursor-pointer"
            >
              Log Learning Session (+25 XP)
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
            <History className="w-5 h-5 text-[#C78368]" /> Recent Activity History
          </h2>
          {state.gamification.activities.length === 0 ? (
            <p className="text-xs text-[#5C615A]">
              No completed learning activities yet. Finish a 2-minute challenge above to start!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {state.gamification.activities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#E9E2D5]/40 border border-[#D9CFC0]/80 text-xs"
                >
                  <div>
                    <p className="font-medium text-[#252824]">{act.title}</p>
                    <p className="text-[11px] text-[#5C615A]">{act.date}</p>
                  </div>
                  <span className="font-semibold text-[#153D36] shrink-0">+{act.xpEarned} XP</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

