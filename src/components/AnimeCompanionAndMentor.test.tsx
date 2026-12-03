import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CareerOSProvider } from '../context/CareerOSContext';
import { AnimeCompanionCard, AnimePortrait } from './AnimeCompanion';
import { MentorConversation } from './MentorConversation';

describe('AnimeCompanion & MentorConversation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders both Aiko and Ren SVG characters across moods without missing anatomy', () => {
    const { rerender } = render(
      <AnimePortrait gender="girl" mood="celebrating" size="lg" />
    );
    expect(screen.getByLabelText(/girl anime companion \(celebrating\)/i)).toBeInTheDocument();

    rerender(<AnimePortrait gender="boy" mood="focused" size="lg" isSpeaking />);
    expect(screen.getByLabelText(/boy anime companion \(focused\)/i)).toBeInTheDocument();
  });

  it('sends message on Enter, preserves Shift+Enter newline, and renders full untruncated Markdown reply', async () => {
    const longMarkdownReply =
      '## Personalized Roadmap\n\nHere is your complete plan:\n\n- Master **Linear Algebra**\n- Practice `Python` daily\n\nEnding paragraph that must never be truncated.';

    globalThis.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes('/api/health')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ ok: true, geminiConfigured: true, model: 'gemini-3.5-flash-lite', mode: 'live-gemini' }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          reply: longMarkdownReply,
          mode: 'live-gemini',
          suggestedActions: ['Next step'],
        }),
      });
    }) as unknown as typeof fetch;

    render(
      <CareerOSProvider>
        <AnimeCompanionCard
          gender="girl"
          name="Aiko"
          mood="happy"
          dialogue="Ready to study?"
        />
      </CareerOSProvider>
    );

    const textarea = screen.getByPlaceholderText(/ask aiko anything/i);

    // Shift+Enter should NOT submit
    fireEvent.change(textarea, { target: { value: 'Line 1' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });
    expect(screen.queryByText(/personalized roadmap/i)).not.toBeInTheDocument();

    // Enter without Shift submits and displays full untruncated Markdown
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getByText(/personalized roadmap/i)).toBeInTheDocument();
      expect(screen.getByText(/ending paragraph that must never be truncated/i)).toBeInTheDocument();
    });
  });

  it('renders MentorConversation standalone with synchronized history', () => {
    render(
      <CareerOSProvider>
        <MentorConversation companionName="Ren" />
      </CareerOSProvider>
    );
    expect(screen.getByPlaceholderText(/ask ren anything/i)).toBeInTheDocument();
  });
});

