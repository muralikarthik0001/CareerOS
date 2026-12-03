import { CompanionGender, VoiceLanguage, VoiceSettings } from '../types';

const VOICE_STORAGE_KEY = 'careeros_voice_settings_v1';

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  language: 'en',
  autoSpeak: false,
  muted: false,
  rate: 1.0,
  volume: 0.9,
  preferredVoiceURIByGender: {
    girl: null,
    boy: null,
  },
};

export const LANGUAGE_LABELS: Record<VoiceLanguage, { label: string; native: string; bcp47Prefix: string }> = {
  en: { label: 'English', native: 'English', bcp47Prefix: 'en' },
  te: { label: 'Telugu', native: 'తెలుగు', bcp47Prefix: 'te' },
  hi: { label: 'Hindi', native: 'हिन्दी', bcp47Prefix: 'hi' },
};

export function loadVoiceSettings(): VoiceSettings {
  try {
    const raw = localStorage.getItem(VOICE_STORAGE_KEY);
    if (!raw) return DEFAULT_VOICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VoiceSettings>;
    return {
      ...DEFAULT_VOICE_SETTINGS,
      ...parsed,
      preferredVoiceURIByGender: {
        ...DEFAULT_VOICE_SETTINGS.preferredVoiceURIByGender,
        ...(parsed.preferredVoiceURIByGender || {}),
      },
    };
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export function saveVoiceSettings(settings: VoiceSettings): void {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

/**
 * Strips Markdown formatting, code blocks, URLs, and symbols so speech sounds natural.
 */
export function sanitizeTextForSpeech(markdown: string): string {
  if (!markdown) return '';
  let text = markdown;

  // Replace fenced code blocks with a brief spoken note
  text = text.replace(/```[\s\S]*?```/g, ' Code snippet omitted. ');
  // Remove inline code backticks but keep the word
  text = text.replace(/`([^`]+)`/g, '$1');
  // Replace markdown links [label](url) with label
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Remove bare URLs
  text = text.replace(/https?:\/\/\S+/g, '');
  // Remove heading hashes
  text = text.replace(/^#{1,6}\s+/gm, '');
  // Remove bold/italic markers
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
  text = text.replace(/\*([^*]+)\*/g, '$1');
  text = text.replace(/__([^_]+)__/g, '$1');
  text = text.replace(/_([^_]+)_/g, '$1');
  // Remove bullet markers
  text = text.replace(/^\s*[-*•]\s+/gm, '');
  // Clean numbered list punctuation slightly for smoother reading
  text = text.replace(/^\s*(\d+)\.\s+/gm, '$1. ');
  // Remove Demo Mode bracket wrapper if present
  text = text.replace(/\[Demo Assistant Mode[^\]]*\]/gi, 'Demo Assistant Mode.');
  // Collapse excessive whitespace/newlines
  text = text.replace(/\n{2,}/g, '. ').replace(/\n/g, ' ').replace(/\s{2,}/g, ' ').trim();

  return text;
}

/**
 * Splits long text into sentence-sized chunks (<= 220 chars) so Chrome's SpeechSynthesis
 * does not silently drop long utterances.
 */
export function splitIntoSpeechChunks(text: string, maxLen = 210): string[] {
  const clean = text.trim();
  if (!clean) return [];

  const sentences = clean.match(/[^.!?।]+[.!?।]*\s*/g) || [clean];
  const chunks: string[] = [];
  let buffer = '';

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if ((buffer + ' ' + trimmed).trim().length <= maxLen) {
      buffer = (buffer + ' ' + trimmed).trim();
    } else {
      if (buffer) chunks.push(buffer);
      if (trimmed.length <= maxLen) {
        buffer = trimmed;
      } else {
        // Hard wrap very long clauses on word boundaries
        const words = trimmed.split(/\s+/);
        let part = '';
        for (const w of words) {
          if ((part + ' ' + w).trim().length <= maxLen) {
            part = (part + ' ' + w).trim();
          } else {
            if (part) chunks.push(part);
            part = w;
          }
        }
        buffer = part;
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

const FEMALE_HINTS = ['aria', 'jenny', 'zira', 'samantha', 'victoria', 'karen', 'moira', 'neerja', 'swara', 'shruti', 'heera', 'kalpana', 'female', 'woman', 'girl'];
const MALE_HINTS = ['guy', 'david', 'mark', 'daniel', 'alex', 'ravi', 'prabhat', 'madhur', 'mohan', 'male', 'man', 'boy'];

export function getVoicesForLanguage(voices: SpeechSynthesisVoice[], lang: VoiceLanguage): SpeechSynthesisVoice[] {
  const prefix = LANGUAGE_LABELS[lang].bcp47Prefix.toLowerCase();
  return voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
}

export function pickBestVoiceForCharacter(
  voices: SpeechSynthesisVoice[],
  lang: VoiceLanguage,
  gender: CompanionGender,
  manualVoiceURI: string | null
): { voice: SpeechSynthesisVoice | null; exactLanguageMatch: boolean } {
  if (!voices.length) {
    return { voice: null, exactLanguageMatch: false };
  }

  if (manualVoiceURI) {
    const manual = voices.find((v) => v.voiceURI === manualVoiceURI);
    if (manual) {
      const exact = manual.lang.toLowerCase().startsWith(LANGUAGE_LABELS[lang].bcp47Prefix);
      return { voice: manual, exactLanguageMatch: exact };
    }
  }

  const langVoices = getVoicesForLanguage(voices, lang);
  const exactLanguageMatch = langVoices.length > 0;
  const pool = exactLanguageMatch ? langVoices : getVoicesForLanguage(voices, 'en');
  const finalPool = pool.length > 0 ? pool : voices;

  const hints = gender === 'girl' ? FEMALE_HINTS : MALE_HINTS;

  const scored = finalPool.map((v) => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (name.includes('natural') || name.includes('online') || name.includes('neural')) score += 4;
    if (name.includes('google') || name.includes('microsoft')) score += 2;
    if (hints.some((h) => name.includes(h))) score += 5;
    if (v.localService) score += 1;
    return { v, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return { voice: scored[0]?.v || null, exactLanguageMatch };
}

