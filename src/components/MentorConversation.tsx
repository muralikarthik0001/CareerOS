import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bot, Pause, Play, RotateCcw, Send, Sparkles, Square, User, Volume2 } from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Handle inline `code`, **bold**, and *italic*
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[#252824]/10 text-[#153D36] font-mono text-[12px]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-[#252824]">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length >= 2) {
      return (
        <em key={i} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export const MarkdownContent: React.FC<{ content: string; isUser?: boolean }> = ({
  content,
  isUser = false,
}) => {
  if (isUser) {
    return <div className="whitespace-pre-wrap break-words leading-relaxed">{content}</div>;
  }

  // Split out fenced code blocks first
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 leading-relaxed break-words">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={segIdx}
              className="p-3 rounded-xl bg-[#252824] text-[#F8F6EF] text-xs font-mono overflow-x-auto"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = segment.split('\n');
        const blocks: React.ReactNode[] = [];
        let listItems: { ordered: boolean; text: string }[] = [];

        const flushList = (keyPrefix: string) => {
          if (!listItems.length) return;
          const ordered = listItems[0].ordered;
          const Tag = ordered ? 'ol' : 'ul';
          blocks.push(
            <Tag
              key={`${keyPrefix}-list`}
              className={`space-y-1 pl-5 ${ordered ? 'list-decimal' : 'list-disc'}`}
            >
              {listItems.map((item, idx) => (
                <li key={idx} className="text-sm leading-relaxed">
                  {renderInlineMarkdown(item.text)}
                </li>
              ))}
            </Tag>
          );
          listItems = [];
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trimEnd();
          const trimmed = line.trim();

          if (!trimmed) {
            flushList(`${segIdx}-${lineIdx}`);
            return;
          }

          const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
          if (headingMatch) {
            flushList(`${segIdx}-${lineIdx}`);
            const level = headingMatch[1].length;
            const cls =
              level === 1
                ? 'font-serif text-base font-semibold text-[#153D36] pt-1'
                : level === 2
                ? 'font-serif text-sm font-semibold text-[#153D36] pt-1'
                : 'text-sm font-semibold text-[#252824] pt-0.5';
            blocks.push(
              <p key={`${segIdx}-${lineIdx}`} className={cls}>
                {renderInlineMarkdown(headingMatch[2])}
              </p>
            );
            return;
          }

          const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
          if (ulMatch) {
            if (listItems.length && listItems[0].ordered) flushList(`${segIdx}-${lineIdx}`);
            listItems.push({ ordered: false, text: ulMatch[1] });
            return;
          }

          const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
          if (olMatch) {
            if (listItems.length && !listItems[0].ordered) flushList(`${segIdx}-${lineIdx}`);
            listItems.push({ ordered: true, text: olMatch[1] });
            return;
          }

          flushList(`${segIdx}-${lineIdx}`);
          blocks.push(
            <p key={`${segIdx}-${lineIdx}`} className="text-sm leading-relaxed">
              {renderInlineMarkdown(trimmed)}
            </p>
          );
        });

        flushList(`${segIdx}-end`);
        return <React.Fragment key={segIdx}>{blocks}</React.Fragment>;
      })}
    </div>
  );
};

interface MentorConversationProps {
  compact?: boolean;
  onContinueFull?: () => void;
  companionName?: string;
}

export const MentorConversation: React.FC<MentorConversationProps> = ({
  compact = false,
  onContinueFull,
  companionName,
}) => {
  const {
    state,
    askMentor,
    isMentorLoading,
    setCompanionMoodOverride,
    speechSupported,
    speakingMessageId,
    isSpeaking,
    isSpeechPaused,
    speakMessage,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    replaySpeech,
  } = useCareerOS();
  const [input, setInput] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const displayName =
    companionName ||
    state.profile?.companionName ||
    (state.profile?.companion === 'boy' ? 'Ren' : 'Aiko');

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom < 80;
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !shouldAutoScrollRef.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [state.mentorHistory.length, isMentorLoading]);

  const submitMessage = async () => {
    const text = input.trim();
    if (!text || isMentorLoading) return;
    shouldAutoScrollRef.current = true;
    setInput('');
    await askMentor(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    if (val.length === 1 && !isMentorLoading) {
      setCompanionMoodOverride('listening', `I'm listening—go ahead with your question.`);
    }
  };

  return (
    <div
      className={`flex flex-col bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl overflow-hidden ${
        compact ? 'h-[340px]' : 'h-[500px]'
      }`}
    >
      {/* Top bar in compact mode */}
      {compact && (
        <div className="px-4 py-2.5 border-b border-[#D9CFC0] bg-[#E9E2D5]/40 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#252824]">
            Conversation with {displayName} ({state.mentorHistory.length} messages)
          </span>
          {onContinueFull && (
            <button
              onClick={onContinueFull}
              className="inline-flex items-center gap-1 font-semibold text-[#153D36] hover:underline cursor-pointer"
            >
              Continue conversation <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Active Voice Playback Bar */}
      {speechSupported && isSpeaking && (
        <div className="px-4 py-2 border-b border-[#D9CFC0] bg-[#DCE3D7]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#153D36]">
            <Volume2 className="w-3.5 h-3.5 animate-pulse" />
            {displayName} is {isSpeechPaused ? 'paused' : 'speaking'}...
          </span>
          <div className="flex items-center gap-1.5">
            {isSpeechPaused ? (
              <button
                type="button"
                onClick={resumeSpeech}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#153D36] text-[#F8F6EF] cursor-pointer"
                aria-label="Resume speech"
              >
                <Play className="w-3 h-3" /> Resume
              </button>
            ) : (
              <button
                type="button"
                onClick={pauseSpeech}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#153D36]/30 bg-[#F8F6EF] text-[#153D36] cursor-pointer"
                aria-label="Pause speech"
              >
                <Pause className="w-3 h-3" /> Pause
              </button>
            )}
            <button
              type="button"
              onClick={replaySpeech}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#D9CFC0] bg-[#F8F6EF] text-[#252824] cursor-pointer"
              aria-label="Replay speech"
            >
              <RotateCcw className="w-3 h-3" /> Replay
            </button>
            <button
              type="button"
              onClick={stopSpeech}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#C78368]/40 bg-[#F3E5DE] text-[#7A3E26] cursor-pointer"
              aria-label="Stop speech"
            >
              <Square className="w-3 h-3" /> Stop
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Messages Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4"
      >
        {state.mentorHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-2.5 py-6">
            <Bot className="w-7 h-7 text-[#153D36]" />
            <h3 className="font-serif text-lg font-semibold">
              Ask {displayName} anything about your path
            </h3>
            <p className="text-xs text-[#5C615A] leading-relaxed">
              Get complete, tailored guidance on careers, study plans, concepts, or exam strategy.
              Press <kbd className="px-1.5 py-0.5 rounded bg-[#E9E2D5] text-[10px]">Enter</kbd> to
              send or <kbd className="px-1.5 py-0.5 rounded bg-[#E9E2D5] text-[10px]">Shift+Enter</kbd>{' '}
              for a new line.
            </p>
          </div>
        ) : (
          state.mentorHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-[#153D36] text-[#F8F6EF] flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-3.5 h-3.5" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-[#153D36] text-[#F8F6EF]'
                    : 'bg-[#E9E2D5]/60 border border-[#D9CFC0] text-[#252824]'
                }`}
              >
                <MarkdownContent content={msg.content} isUser={msg.role === 'user'} />

                {msg.role === 'assistant' && (
                  <div className="mt-2.5 pt-2 border-t border-[#D9CFC0]/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-[#5C615A]">
                        {msg.mode === 'live-gemini' ? 'Live Gemini' : 'Demo Assistant'}
                      </span>
                      {speechSupported && (
                        <div className="inline-flex items-center gap-1">
                          {speakingMessageId === msg.id && isSpeaking ? (
                            <>
                              <button
                                type="button"
                                onClick={isSpeechPaused ? resumeSpeech : pauseSpeech}
                                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[#153D36] text-[#F8F6EF] cursor-pointer"
                                aria-label={isSpeechPaused ? 'Resume reading message' : 'Pause reading message'}
                              >
                                {isSpeechPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                                {isSpeechPaused ? 'Resume' : 'Pause'}
                              </button>
                              <button
                                type="button"
                                onClick={stopSpeech}
                                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border border-[#C78368]/40 bg-[#F3E5DE] text-[#7A3E26] cursor-pointer"
                                aria-label="Stop reading message"
                              >
                                <Square className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => speakMessage(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border border-[#D9CFC0] bg-[#F8F6EF] hover:border-[#153D36] text-[#153D36] cursor-pointer"
                              aria-label={`Listen to ${displayName} read this message`}
                              title="Listen"
                            >
                              <Volume2 className="w-3 h-3" /> Listen
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedActions.map((act) => (
                          <button
                            key={act}
                            onClick={() => {
                              shouldAutoScrollRef.current = true;
                              askMentor(act);
                            }}
                            disabled={isMentorLoading}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-[#F8F6EF] border border-[#D9CFC0] hover:border-[#153D36] text-[#153D36] cursor-pointer"
                          >
                            {act}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-xl bg-[#C78368] text-[#F8F6EF] flex items-center justify-center shrink-0 mt-1">
                  <User className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))
        )}

        {isMentorLoading && (
          <div className="flex items-center gap-2.5 text-xs text-[#5C615A]">
            <div className="w-7 h-7 rounded-xl bg-[#153D36] text-[#F8F6EF] flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="px-3.5 py-2 rounded-2xl bg-[#E9E2D5]/60 border border-[#D9CFC0] flex items-center gap-1.5">
              <span>{displayName} is thinking</span>
              <span className="inline-flex gap-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#153D36] animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#153D36] animate-bounce" style={{ animationDelay: '0.15s' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#153D36] animate-bounce" style={{ animationDelay: '0.3s' }} />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Multiline Input Bar (Enter sends, Shift+Enter newline) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitMessage();
        }}
        className="p-3 border-t border-[#D9CFC0] bg-[#F8F6EF] flex items-end gap-2"
      >
        <textarea
          rows={1}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={`Ask ${displayName} anything... (Enter to send, Shift+Enter for new line)`}
          className="flex-1 px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80 text-sm resize-none max-h-28 focus:outline-none focus:border-[#153D36]"
        />
        <button
          type="submit"
          disabled={isMentorLoading || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium hover:bg-[#1F534A] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};

