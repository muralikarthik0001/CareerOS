import React, { useEffect, useRef, useState } from 'react';
import { CompanionGender, CompanionMood } from '../types';
import {
  Compass,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MentorConversation } from './MentorConversation';
import { useCareerOS } from '../context/CareerOSContext';

interface AnimeCompanionProps {
  gender: CompanionGender;
  name?: string;
  mood: CompanionMood;
  dialogue: string;
  muted?: boolean;
  bubbleDismissed?: boolean;
  onToggleMute?: () => void;
  onDismissBubble?: () => void;
  onRestoreBubble?: () => void;
  onCharacterClick?: () => void;
  onQuickAction?: (action: 'challenge' | 'goals' | 'careers' | 'mentor') => void;
  onContinueConversation?: () => void;
  compact?: boolean;
}

const MOOD_LABELS: Record<CompanionMood, { label: string; badgeClass: string }> = {
  idle: { label: 'Neutral · Present', badgeClass: 'bg-[#E9E2D5] text-[#252824]' },
  happy: { label: 'Happy', badgeClass: 'bg-[#DCE3D7] text-[#153D36]' },
  excited: { label: 'Excited', badgeClass: 'bg-[#F3E5DE] text-[#9E5A40]' },
  focused: { label: 'Studying · Focused', badgeClass: 'bg-[#153D36] text-[#F8F6EF]' },
  thinking: { label: 'Thinking', badgeClass: 'bg-[#E9E2D5] text-[#252824]' },
  explaining: { label: 'Explaining', badgeClass: 'bg-[#DCE3D7] text-[#153D36]' },
  listening: { label: 'Listening', badgeClass: 'bg-[#E9E2D5] text-[#252824]' },
  resting: { label: 'Resting', badgeClass: 'bg-[#E9E2D5]/80 text-[#5C615A]' },
  encouraging: { label: 'Encouraging', badgeClass: 'bg-[#F3E5DE] text-[#9E5A40]' },
  celebrating: { label: 'Celebrating', badgeClass: 'bg-[#153D36] text-[#F8F6EF]' },
  supportive: { label: 'Supportive', badgeClass: 'bg-[#DCE3D7] text-[#153D36]' },
};

const AnimeHand: React.FC<{
  cx: number;
  cy: number;
  angle?: number;
  side: 'left' | 'right';
  open?: boolean;
}> = ({ cx, cy, angle = 0, side, open = false }) => {
  const thumbX = side === 'left' ? 7 : -7;
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${angle})`}>
      {/* Wrist cuff */}
      <rect x="-6.5" y="4" width="13" height="5" rx="2.5" fill="#F8F6EF" stroke="#D9CFC0" strokeWidth="0.9" />
      {/* Palm */}
      <ellipse cx="0" cy="0" rx="7.5" ry="8.5" fill="#F7DFCE" stroke="#DFB89E" strokeWidth="1" />
      {/* Thumb */}
      <ellipse
        cx={thumbX}
        cy="1"
        rx="3"
        ry="5"
        transform={`rotate(${side === 'left' ? -25 : 25} ${thumbX} 1)`}
        fill="#F7DFCE"
        stroke="#DFB89E"
        strokeWidth="0.9"
      />
      {/* Natural fingers */}
      {open ? (
        <g stroke="#DFB89E" strokeWidth="0.8" fill="#F7DFCE">
          <rect x="-6" y="-13" width="2.7" height="8" rx="1.3" />
          <rect x="-2.4" y="-14.5" width="2.8" height="9.5" rx="1.4" />
          <rect x="1.2" y="-14" width="2.7" height="9" rx="1.3" />
          <rect x="4.5" y="-12" width="2.4" height="7" rx="1.2" />
        </g>
      ) : (
        <g stroke="#DFB89E" strokeWidth="0.8" fill="#F7DFCE">
          <rect x="-5.2" y="-10.5" width="2.6" height="6" rx="1.3" />
          <rect x="-2" y="-11.5" width="2.8" height="6.8" rx="1.3" />
          <rect x="1.2" y="-11" width="2.6" height="6.5" rx="1.3" />
          <rect x="4" y="-9.5" width="2.3" height="5.5" rx="1.1" />
        </g>
      )}
    </g>
  );
};

export const AnimePortrait: React.FC<{
  gender: CompanionGender;
  mood: CompanionMood;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isSpeaking?: boolean;
  onClick?: () => void;
  interactive?: boolean;
}> = ({ gender, mood, size = 'md', isSpeaking = false, onClick, interactive = true }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const irisRef = useRef<SVGGElement | null>(null);
  const targetEyeRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const currentEyeRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerNearRef = useRef(false);

  const [isBlinking, setIsBlinking] = useState(false);

  // Randomized natural blinking (2.6s to 5.8s)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let blinkTimer: ReturnType<typeof setTimeout>;
    let openTimer: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const nextDelay = 2600 + Math.random() * 3200;
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        openTimer = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, nextDelay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(openTimer);
    };
  }, []);

  // Smooth requestAnimationFrame eye tracking + subtle idle look-around (zero React re-renders)
  useEffect(() => {
    if (!interactive) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const glanceSpots = [
      { x: 0, y: 0 },
      { x: 2.2, y: -0.5 },
      { x: -2.2, y: 0.4 },
      { x: 1.2, y: -1.1 },
      { x: 0, y: 0 },
    ];

    const idleInterval = setInterval(() => {
      if (!pointerNearRef.current) {
        targetEyeRef.current = glanceSpots[Math.floor(Math.random() * glanceSpots.length)];
      }
    }, 3800);

    const handleMouseMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.36;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 380) {
        pointerNearRef.current = true;
        const maxOffset = 2.8;
        targetEyeRef.current = {
          x: Math.max(-maxOffset, Math.min(maxOffset, dx / 70)),
          y: Math.max(-maxOffset, Math.min(maxOffset, dy / 70)),
        };
      } else {
        pointerNearRef.current = false;
      }
    };

    let rafId = 0;
    const animateEyes = () => {
      const cur = currentEyeRef.current;
      const tgt = targetEyeRef.current;
      cur.x += (tgt.x - cur.x) * 0.14;
      cur.y += (tgt.y - cur.y) * 0.14;
      if (irisRef.current) {
        irisRef.current.style.transform = `translate(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px)`;
      }
      rafId = requestAnimationFrame(animateEyes);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = requestAnimationFrame(animateEyes);

    return () => {
      clearInterval(idleInterval);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [interactive]);

  const sizeClass =
    size === 'xs'
      ? 'w-14 h-16'
      : size === 'sm'
      ? 'w-16 h-20'
      : size === 'lg'
      ? 'w-44 h-52 sm:w-48 sm:h-56'
      : 'w-32 h-36';

  const isFocused = mood === 'focused';
  const isThinking = mood === 'thinking';
  const isCelebrating = mood === 'celebrating' || mood === 'excited';
  const isExplaining = mood === 'explaining' || mood === 'supportive';
  const isEncouraging = mood === 'encouraging';
  const isListening = mood === 'listening';
  const isResting = mood === 'resting';
  const isHappy = mood === 'happy';

  const bodyAnimClass = isCelebrating ? 'companion-celebrate' : 'companion-breathe';
  const headAnimClass = isSpeaking
    ? 'companion-head-speak'
    : isThinking
    ? 'companion-head-thinking'
    : isEncouraging || isListening
    ? 'companion-head-encouraging'
    : isFocused
    ? 'companion-head-focused'
    : 'companion-head-idle';

  // Render complete, anatomically balanced two-arm + two-hand poses inside viewBox 0 0 220 240
  const renderArmsAndHands = () => {
    if (isCelebrating) {
      // Both hands raised joyfully
      return (
        <g style={{ transition: 'transform 350ms ease' }}>
          <path d="M72 152 C52 142, 44 122, 46 104" stroke="#153D36" strokeWidth="16" strokeLinecap="round" fill="none" />
          <AnimeHand cx={46} cy={96} angle={-14} side="left" open />
          <path d="M148 152 C168 142, 176 122, 174 104" stroke="#153D36" strokeWidth="16" strokeLinecap="round" fill="none" />
          <AnimeHand cx={174} cy={96} angle={14} side="right" open />
        </g>
      );
    }

    if (isFocused) {
      // Studying: both hands holding an open editorial study book
      return (
        <g>
          <path d="M72 152 C56 168, 60 186, 74 188" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <path d="M148 152 C164 168, 160 186, 146 188" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          {/* Open Study Book */}
          <g transform="translate(74, 162)">
            <path d="M0 6 Q18 0 36 6 L36 42 Q18 36 0 42 Z" fill="#F8F6EF" stroke="#C78368" strokeWidth="2.2" />
            <path d="M36 6 Q54 0 72 6 L72 42 Q54 36 36 42 Z" fill="#F8F6EF" stroke="#C78368" strokeWidth="2.2" />
            <line x1="36" y1="6" x2="36" y2="42" stroke="#9E5A40" strokeWidth="1.5" />
            <line x1="8" y1="15" x2="28" y2="14" stroke="#A8B7A0" strokeWidth="1.4" />
            <line x1="8" y1="22" x2="28" y2="21" stroke="#A8B7A0" strokeWidth="1.4" />
            <line x1="44" y1="14" x2="64" y2="15" stroke="#A8B7A0" strokeWidth="1.4" />
            <line x1="44" y1="21" x2="64" y2="22" stroke="#A8B7A0" strokeWidth="1.4" />
          </g>
          <AnimeHand cx={72} cy={186} angle={15} side="left" />
          <AnimeHand cx={148} cy={186} angle={-15} side="right" />
        </g>
      );
    }

    if (isThinking) {
      // Right hand near chin, left arm supporting elbow
      return (
        <g>
          <path d="M72 152 C56 172, 68 190, 98 188" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <AnimeHand cx={102} cy={186} angle={75} side="left" />
          <path d="M148 152 C164 162, 150 134, 126 130" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <AnimeHand cx={123} cy={128} angle={-22} side="right" />
        </g>
      );
    }

    if (isExplaining || isEncouraging) {
      // Natural two-hand open explaining / supportive gesture
      return (
        <g>
          <path d="M72 152 C52 166, 48 176, 54 160" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <AnimeHand cx={54} cy={156} angle={-22} side="left" open />
          <path d="M148 152 C168 166, 172 174, 166 154" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <AnimeHand cx={166} cy={150} angle={22} side="right" open />
        </g>
      );
    }

    if (isHappy) {
      // Cheerful two-hand welcoming pose (right hand raised wave, left hand warm resting)
      return (
        <g>
          <path d="M72 152 C56 172, 62 192, 78 194" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <AnimeHand cx={80} cy={193} angle={40} side="left" />
          <g className="companion-arm-wave">
            <path d="M148 152 C166 144, 174 128, 170 110" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
            <AnimeHand cx={170} cy={104} angle={12} side="right" open />
          </g>
        </g>
      );
    }

    if (isListening) {
      // Attentive pose with both hands gently clasped in front
      return (
        <g>
          <path d="M72 152 C58 176, 72 198, 98 196" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <path d="M148 152 C162 176, 148 198, 122 196" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
          <AnimeHand cx={100} cy={196} angle={65} side="left" />
          <AnimeHand cx={120} cy={196} angle={-65} side="right" />
        </g>
      );
    }

    // Neutral (idle) & Resting: both arms & both hands clearly visible and balanced
    return (
      <g>
        <path d="M72 152 C56 172, 58 190, 68 202" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
        <AnimeHand cx={69} cy={202} angle={18} side="left" />
        <path d="M148 152 C164 172, 162 190, 152 202" stroke="#153D36" strokeWidth="15" strokeLinecap="round" fill="none" />
        <AnimeHand cx={151} cy={202} angle={-18} side="right" />
      </g>
    );
  };

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      title={onClick ? 'Click to interact with your companion' : undefined}
      className={`relative ${sizeClass} rounded-3xl bg-gradient-to-b from-[#DCE3D7] via-[#E9E2D5]/75 to-[#E9E2D5] border border-[#D9CFC0] overflow-hidden shrink-0 flex items-end justify-center shadow-inner select-none ${
        onClick ? 'cursor-pointer hover:border-[#153D36]/60 transition-colors' : ''
      }`}
    >
      {/* Subtle Ambient Circle Backdrop */}
      <div className="absolute inset-x-4 top-4 aspect-square rounded-full bg-[#F8F6EF]/45 pointer-events-none" />

      {/* Dynamic Mood Aura */}
      {isCelebrating && (
        <div className="absolute inset-0 pointer-events-none">
          <span className="companion-sparkle absolute top-3 left-4 text-[#C78368] text-sm">✦</span>
          <span className="companion-sparkle absolute top-5 right-4 text-[#153D36] text-xs" style={{ animationDelay: '0.4s' }}>✦</span>
        </div>
      )}
      {isThinking && (
        <div className="absolute top-3 right-4 flex gap-1 pointer-events-none animate-pulse">
          <span className="w-2 h-2 rounded-full bg-[#153D36]/55" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#153D36]/35 mt-1.5" />
        </div>
      )}

      <svg
        viewBox="0 0 220 240"
        className="w-full h-full relative z-10"
        aria-label={`${gender} anime companion (${mood})`}
      >
        <g className={bodyAnimClass}>
          {/* Back Hair Layer (Girl) */}
          {gender === 'girl' && (
            <path
              className="companion-hair-back-sway"
              d="M64 78 C54 118, 56 168, 66 196 L154 196 C164 168, 166 118, 156 78 C152 36, 134 24, 110 24 C86 24, 68 36, 64 78 Z"
              fill="#252824"
            />
          )}

          {/* Torso & Tailored Editorial Blazer */}
          <path
            d="M66 236 C68 168, 82 146, 110 146 C138 146, 152 168, 154 236 Z"
            fill="#153D36"
          />
          {/* Ivory Shirt & Lapels */}
          <path d="M91 146 L110 180 L129 146 Z" fill="#F8F6EF" />
          <path d="M86 146 L98 184 L91 146 Z" fill="#1F534A" />
          <path d="M134 146 L122 184 L129 146 Z" fill="#1F534A" />

          {/* Terracotta Silk Ribbon (Aiko) / Tailored Tie (Ren) */}
          {gender === 'girl' ? (
            <g>
              <path d="M101 156 L110 165 L119 156 L116 180 L110 172 L104 180 Z" fill="#C78368" />
              <circle cx="110" cy="160" r="3.2" fill="#9E5A40" />
            </g>
          ) : (
            <path d="M107 154 L113 154 L112 194 L110 200 L108 194 Z" fill="#C78368" />
          )}

          {/* Neck */}
          <rect x="100" y="124" width="20" height="26" rx="8" fill="#F4D7C4" />
          <path d="M100 129 Q110 137 120 129 L120 124 L100 124 Z" fill="#E3BEA6" />

          {/* Complete Two-Arm & Two-Hand Pose Layer */}
          {renderArmsAndHands()}

          {/* Head Group */}
          <g className={headAnimClass}>
            {/* Ears */}
            <ellipse cx="74" cy="94" rx="5" ry="8" fill="#F4D7C4" />
            <ellipse cx="146" cy="94" rx="5" ry="8" fill="#F4D7C4" />

            {/* Mature Anime Face Contour */}
            <path
              d="M75 78 C75 46, 145 46, 145 78 C145 110, 128 129, 110 131 C92 129, 75 110, 75 78 Z"
              fill="#F7DFCE"
            />

            {/* Subtle Blush */}
            <ellipse cx="87" cy="103" rx="6.5" ry="3" fill="#C78368" opacity={isCelebrating ? 0.36 : 0.16} />
            <ellipse cx="133" cy="103" rx="6.5" ry="3" fill="#C78368" opacity={isCelebrating ? 0.36 : 0.16} />

            {/* Eyes & Separate Eyelid Layer */}
            {isCelebrating ? (
              <g stroke="#252824" strokeWidth="2.8" strokeLinecap="round" fill="none">
                <path d="M84 91 Q92 83 100 91" />
                <path d="M120 91 Q128 83 136 91" />
              </g>
            ) : isResting ? (
              <g stroke="#252824" strokeWidth="2.2" strokeLinecap="round" fill="none">
                <path d="M84 92 Q92 96 100 92" />
                <path d="M120 92 Q128 96 136 92" />
              </g>
            ) : (
              <g>
                <ellipse cx="92" cy="91" rx="7.6" ry={isFocused ? 5.6 : 7.4} fill="#F8F6EF" />
                <ellipse cx="128" cy="91" rx="7.6" ry={isFocused ? 5.6 : 7.4} fill="#F8F6EF" />

                <g ref={irisRef}>
                  <ellipse cx="92" cy="91" rx="5.8" ry={isFocused ? 4.9 : 6.3} fill="#252824" />
                  <ellipse cx="92" cy="92.5" rx="3.9" ry="3.1" fill="#153D36" opacity="0.7" />
                  <circle cx="94" cy="88.5" r="2.1" fill="#F8F6EF" />
                  <circle cx="90" cy="93.5" r="1.1" fill="#A8B7A0" />

                  <ellipse cx="128" cy="91" rx="5.8" ry={isFocused ? 4.9 : 6.3} fill="#252824" />
                  <ellipse cx="128" cy="92.5" rx="3.9" ry="3.1" fill="#153D36" opacity="0.7" />
                  <circle cx="130" cy="88.5" r="2.1" fill="#F8F6EF" />
                  <circle cx="126" cy="93.5" r="1.1" fill="#A8B7A0" />
                </g>

                {/* Animated Eyelid Blink Layer */}
                <g
                  style={{
                    transformOrigin: '110px 84px',
                    transform: isBlinking ? 'scaleY(1)' : 'scaleY(0)',
                    transition: 'transform 75ms ease-in-out',
                  }}
                >
                  <ellipse cx="92" cy="91" rx="8" ry="8" fill="#F7DFCE" />
                  <ellipse cx="128" cy="91" rx="8" ry="8" fill="#F7DFCE" />
                  <path d="M84 92 Q92 96 100 92" stroke="#252824" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  <path d="M120 92 Q128 96 136 92" stroke="#252824" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                </g>

                {!isBlinking && (
                  <g stroke="#252824" strokeWidth="2.3" fill="none" strokeLinecap="round">
                    <path d="M83.5 86 Q92 81 100.5 86" />
                    <path d="M119.5 86 Q128 81 136.5 86" />
                  </g>
                )}
              </g>
            )}

            {/* Refined Study Glasses in Focused Mode */}
            {isFocused && (
              <g stroke="#153D36" strokeWidth="1.9" fill="none" opacity="0.9">
                <rect x="81.5" y="82" width="21" height="16" rx="3.5" />
                <rect x="117.5" y="82" width="21" height="16" rx="3.5" />
                <line x1="102.5" y1="89" x2="117.5" y2="89" />
              </g>
            )}

            {/* Expressive Eyebrows */}
            {isFocused ? (
              <g stroke="#252824" strokeWidth="2" strokeLinecap="round">
                <path d="M84 76 L100 79" />
                <path d="M136 76 L120 79" />
              </g>
            ) : isThinking ? (
              <g stroke="#252824" strokeWidth="2" strokeLinecap="round">
                <path d="M84 77 Q92 74 100 77" />
                <path d="M120 74 Q128 71 136 75" />
              </g>
            ) : (
              <g stroke="#252824" strokeWidth="1.9" strokeLinecap="round">
                <path d="M84 76 Q92 73 100 76" />
                <path d="M120 76 Q128 73 136 76" />
              </g>
            )}

            {/* Nose */}
            <path d="M110 98 L108.5 104" stroke="#C99C82" strokeWidth="1.6" strokeLinecap="round" />

            {/* Expressive Mouth (Animated when speaking) */}
            {isSpeaking ? (
              <ellipse
                cx="110"
                cy="113"
                rx="5.2"
                ry="4.2"
                fill="#C78368"
                stroke="#252824"
                strokeWidth="1.3"
                className="companion-mouth-speak"
              />
            ) : isCelebrating ? (
              <path d="M100 112 Q110 124 120 112 Z" fill="#C78368" stroke="#252824" strokeWidth="1.4" />
            ) : isExplaining ? (
              <ellipse cx="110" cy="114" rx="4.5" ry="3.2" fill="#C78368" stroke="#252824" strokeWidth="1.3" />
            ) : isThinking ? (
              <path d="M105 114 Q110 112.5 115 114" stroke="#252824" strokeWidth="1.9" fill="none" strokeLinecap="round" />
            ) : isFocused || isResting ? (
              <path d="M103 113 Q110 114.5 117 113" stroke="#252824" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            ) : (
              <path d="M102 112 Q110 118.5 118 112" stroke="#252824" strokeWidth="2" fill="none" strokeLinecap="round" />
            )}

            {/* Front & Side Hair Layers */}
            <g className="companion-hair-side-sway">
              {gender === 'girl' ? (
                <g fill="#252824">
                  <path d="M69 82 C66 106, 68 128, 74 140 C77 122, 78 104, 77 84 Z" />
                  <path d="M151 82 C154 106, 152 128, 146 140 C143 122, 142 104, 143 84 Z" />
                  <path d="M69 82 C67 40, 88 24, 110 24 C132 24, 153 40, 151 82 C143 60, 132 52, 121 63 C115 52, 105 52, 99 64 C90 52, 77 60, 69 82 Z" />
                  <rect x="127" y="49" width="12" height="4" rx="2" fill="#C78368" transform="rotate(18 127 49)" />
                </g>
              ) : (
                <g fill="#252824">
                  <path d="M71 84 C68 42, 86 22, 111 22 C136 22, 152 42, 149 84 C142 64, 132 54, 121 65 C115 50, 104 51, 97 66 C89 56, 78 63, 71 84 Z" />
                </g>
              )}
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

export const AnimeCompanionCard: React.FC<AnimeCompanionProps> = ({
  gender,
  name,
  mood,
  dialogue,
  muted = false,
  bubbleDismissed = false,
  onToggleMute,
  onDismissBubble,
  onRestoreBubble,
  onCharacterClick,
  onQuickAction,
  onContinueConversation,
  compact = false,
}) => {
  const displayName = name || (gender === 'girl' ? 'Aiko' : 'Ren');
  const moodMeta = MOOD_LABELS[mood];
  const [showChat, setShowChat] = useState(true);
  const { isSpeaking, isSpeechPaused } = useCareerOS();

  return (
    <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-stretch">
        {/* Character-First Living Stage */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <AnimePortrait
            gender={gender}
            mood={mood}
            size={compact ? 'sm' : 'lg'}
            isSpeaking={isSpeaking && !isSpeechPaused}
            onClick={onCharacterClick}
          />
          <span className="text-[11px] text-[#5C615A]">
            Click {displayName} to interact
          </span>
        </div>

        {/* Speech Bubble & Quick Actions */}
        <div className="flex-1 min-w-0 w-full flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-xl font-semibold text-[#252824]">{displayName}</h3>
                <span className="text-xs text-[#5C615A]">· Living Companion</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${moodMeta.badgeClass}`}>
                  {moodMeta.label}
                </span>
                {onToggleMute && (
                  <button
                    onClick={onToggleMute}
                    className="p-1.5 rounded-lg text-[#5C615A] hover:text-[#252824] hover:bg-[#E9E2D5]/60 cursor-pointer"
                    title={muted ? 'Unmute companion speech bubbles' : 'Mute proactive speech bubbles'}
                    aria-label={muted ? 'Unmute companion' : 'Mute companion'}
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {!muted && !bubbleDismissed ? (
              <div className="relative bg-[#E9E2D5]/70 border border-[#D9CFC0] rounded-2xl px-4 py-3.5 text-sm text-[#252824] leading-relaxed pr-9 shadow-xs">
                “{dialogue}”
                {onDismissBubble && (
                  <button
                    onClick={onDismissBubble}
                    className="absolute top-3 right-3 text-[#5C615A] hover:text-[#252824] cursor-pointer"
                    aria-label="Dismiss suggestion"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  if (muted && onToggleMute) onToggleMute();
                  if (onRestoreBubble) onRestoreBubble();
                }}
                className="text-xs text-[#5C615A] hover:text-[#153D36] underline cursor-pointer"
              >
                {muted ? 'Companion nudges muted — tap to unmute' : `Show ${displayName}'s note`}
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {onQuickAction && (
              <>
                <button
                  onClick={() => onQuickAction('challenge')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-[#153D36] text-[#F8F6EF] hover:bg-[#1F534A] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Start Challenge
                </button>
                <button
                  onClick={() => onQuickAction('goals')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-[#E9E2D5] text-[#252824] hover:bg-[#D9CFC0] transition-colors cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  Today’s Goals
                </button>
                <button
                  onClick={() => onQuickAction('careers')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-[#E9E2D5] text-[#252824] hover:bg-[#D9CFC0] transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Explore Careers
                </button>
              </>
            )}
            <button
              onClick={() => setShowChat((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-[#D9CFC0] text-[#252824] hover:bg-[#E9E2D5]/60 transition-colors cursor-pointer"
            >
              {showChat ? `Hide Conversation` : `Ask ${displayName}`}
            </button>
          </div>
        </div>
      </div>

      {/* Shared, Untruncated Conversation Preview */}
      {showChat && (
        <MentorConversation
          compact
          companionName={displayName}
          onContinueFull={onContinueConversation}
        />
      )}
    </div>
  );
};
