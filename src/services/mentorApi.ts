import { MentorMessage, StudentProfile } from '../types';

export interface MentorHealthStatus {
  ok: boolean;
  geminiConfigured: boolean;
  model: string;
  mode: 'live-gemini' | 'demo-assistant';
}

export async function fetchMentorHealth(): Promise<MentorHealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch {
    return {
      ok: false,
      geminiConfigured: false,
      model: 'demo-assistant',
      mode: 'demo-assistant',
    };
  }
}

export async function sendMentorMessage(params: {
  message: string;
  profile: StudentProfile | null;
  contextSummary: string;
  history: MentorMessage[];
  preferredLanguage?: 'en' | 'te' | 'hi';
}): Promise<{
  reply: string;
  mode: 'live-gemini' | 'demo-assistant';
  suggestedActions: string[];
  fallbackReason?: string;
}> {
  try {
    const res = await fetch('/api/mentor/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    return {
      reply: data.reply,
      mode: data.mode === 'live-gemini' ? 'live-gemini' : 'demo-assistant',
      suggestedActions: data.suggestedActions || [],
      fallbackReason: data.fallbackReason,
    };
  } catch {
    const name = params.profile?.name || 'there';
    return {
      reply: `**[Demo Assistant Mode — Backend offline fallback]**\n\nHi ${name}! I couldn't reach the local Express mentor server, so I'm answering in offline demo mode.\n\nTo enable the server and live Gemini responses, run \`npm run dev\` and configure \`GEMINI_API_KEY\` in your \`.env\` file. Meanwhile, all your Career Navigator, Learning Hub, Portfolio, and Rewards features continue working locally!`,
      mode: 'demo-assistant',
      suggestedActions: [
        'Explore Career Navigator pathways',
        'Complete a 2-minute Learning Hub challenge',
      ],
      fallbackReason: 'Backend server unreachable; using client-side demo fallback.',
    };
  }
}

