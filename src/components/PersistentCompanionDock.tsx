import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, Minimize2, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { AnimePortrait } from './AnimeCompanion';

export const PersistentCompanionDock: React.FC = () => {
  const location = useLocation();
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
    askCompanionQuick,
    isSpeaking,
    isSpeechPaused,
  } = useCareerOS();

  const [minimized, setMinimized] = useState(false);
  const [showAsk, setShowAsk] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  // Dashboard already displays the full AnimeCompanionCard prominently
  if (location.pathname === '/app/dashboard' || location.pathname === '/app/mentor') {
    return null;
  }

  const profile = state.profile;
  const displayName = profile?.companionName || (profile?.companion === 'boy' ? 'Ren' : 'Aiko');

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    const q = question;
    setQuestion('');
    await askCompanionQuick(q);
    setLoading(false);
  };

  if (minimized) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => {
            setMinimized(false);
            restoreCompanionBubble();
          }}
          className="flex items-center gap-2.5 bg-[#F8F6EF] border border-[#D9CFC0] shadow-lg rounded-2xl p-2 pr-3.5 hover:border-[#153D36] transition-all cursor-pointer"
          title={`Open ${displayName}`}
        >
          <AnimePortrait
            gender={profile?.companion || 'girl'}
            mood={companionMood}
            size="xs"
            isSpeaking={isSpeaking && !isSpeechPaused}
          />
          <div className="text-left">
            <p className="text-xs font-semibold text-[#252824]">{displayName}</p>
            <p className="text-[10px] text-[#153D36]">Companion active</p>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 max-w-sm w-[calc(100vw-2.5rem)] sm:w-80">
      <div className="bg-[#F8F6EF]/95 backdrop-blur-md border border-[#D9CFC0] rounded-2xl shadow-xl p-3.5 space-y-2.5">
        <div className="flex items-start gap-3">
          <AnimePortrait
            gender={profile?.companion || 'girl'}
            mood={companionMood}
            size="sm"
            isSpeaking={isSpeaking && !isSpeechPaused}
            onClick={() => triggerCompanionEvent('CHARACTER_CLICKED')}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="font-serif text-sm font-semibold text-[#252824] truncate">
                {displayName}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleCompanionMute}
                  className="p-1 rounded-md text-[#5C615A] hover:text-[#252824] cursor-pointer"
                  title={companionMuted ? 'Unmute nudges' : 'Mute nudges'}
                >
                  {companionMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setMinimized(true)}
                  className="p-1 rounded-md text-[#5C615A] hover:text-[#252824] cursor-pointer"
                  title="Minimize companion"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {!companionMuted && !companionBubbleDismissed ? (
              <div className="relative bg-[#E9E2D5]/70 rounded-xl px-3 py-2 text-xs text-[#252824] leading-snug pr-6">
                “{companionDialogue}”
                <button
                  onClick={dismissCompanionBubble}
                  className="absolute top-1.5 right-1.5 text-[#5C615A] hover:text-[#252824] cursor-pointer"
                  aria-label="Dismiss"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-[#5C615A]">
                Tap {displayName} anytime for encouragement or a quick tip.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            onClick={() => navigate('/app/learn')}
            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#153D36] text-[#F8F6EF] cursor-pointer"
          >
            <Sparkles className="w-3 h-3" /> 2-Min Challenge
          </button>
          <button
            onClick={() => setShowAsk((s) => !s)}
            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-[#D9CFC0] text-[#252824] hover:bg-[#E9E2D5]/60 cursor-pointer"
          >
            <MessageSquare className="w-3 h-3" /> Ask {displayName}
          </button>
        </div>

        {showAsk && (
          <form onSubmit={handleAsk} className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask ${displayName}...`}
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#D9CFC0] bg-white/80 text-xs focus:outline-none focus:border-[#153D36]"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-2.5 py-1.5 rounded-lg bg-[#153D36] text-[#F8F6EF] text-xs disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

