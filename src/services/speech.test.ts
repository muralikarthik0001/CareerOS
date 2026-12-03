import { describe, it, expect } from 'vitest';
import {
  pickBestVoiceForCharacter,
  sanitizeTextForSpeech,
  splitIntoSpeechChunks,
} from './speech';

describe('speech service utilities', () => {
  it('strips Markdown headings, bold/italic, links, bullets, and code blocks for natural speech', () => {
    const md = `## Career Tip\n\n- Focus on **Mathematics** and *Python*\n- Check [MIT OCW](https://ocw.mit.edu) and \`pandas\`\n\n\`\`\`python\nprint("hi")\n\`\`\``;
    const clean = sanitizeTextForSpeech(md);

    expect(clean).not.toContain('##');
    expect(clean).not.toContain('**');
    expect(clean).not.toContain('```');
    expect(clean).not.toContain('https://');
    expect(clean).toContain('Career Tip');
    expect(clean).toContain('Mathematics');
    expect(clean).toContain('MIT OCW');
    expect(clean).toContain('Code snippet omitted.');
  });

  it('splits long text into sentence-sized chunks under maxLen without dropping content', () => {
    const longText =
      'First sentence about data science. Second sentence about mathematics and statistics. Third sentence about building a strong portfolio project for internships. Fourth sentence about staying consistent every single day.';
    const chunks = splitIntoSpeechChunks(longText, 90);

    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((c) => expect(c.length).toBeLessThanOrEqual(90));
    expect(chunks.join(' ')).toContain('First sentence');
    expect(chunks.join(' ')).toContain('staying consistent');
  });

  it('picks appropriate character voice and falls back gracefully when language voice is unavailable', () => {
    const mockVoices = [
      { name: 'Microsoft Aria Online (Natural)', lang: 'en-US', voiceURI: 'aria', localService: false },
      { name: 'Microsoft Guy Online (Natural)', lang: 'en-US', voiceURI: 'guy', localService: false },
    ] as unknown as SpeechSynthesisVoice[];

    const aikoEn = pickBestVoiceForCharacter(mockVoices, 'en', 'girl', null);
    expect(aikoEn.exactLanguageMatch).toBe(true);
    expect(aikoEn.voice?.voiceURI).toBe('aria');

    const renEn = pickBestVoiceForCharacter(mockVoices, 'en', 'boy', null);
    expect(renEn.exactLanguageMatch).toBe(true);
    expect(renEn.voice?.voiceURI).toBe('guy');

    // Telugu not present -> falls back to English voice with exactLanguageMatch: false
    const aikoTe = pickBestVoiceForCharacter(mockVoices, 'te', 'girl', null);
    expect(aikoTe.exactLanguageMatch).toBe(false);
    expect(aikoTe.voice?.voiceURI).toBe('aria');
  });
});

