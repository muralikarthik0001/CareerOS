// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
const request = require('supertest');
const path = require('path');

describe('Express Backend API (/api/health & /api/mentor/chat)', () => {
  const serverPath = path.resolve(__dirname, 'index.js');
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.resetModules();
    delete require.cache[serverPath];
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('GET /api/health returns 200 and reports live or demo mode without exposing keys', async () => {
    const app = require(serverPath);
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(typeof res.body.geminiConfigured).toBe('boolean');
    expect(['live-gemini', 'demo-assistant']).toContain(res.body.mode);
    expect(JSON.stringify(res.body)).not.toContain('AIza');
  });

  it('POST /api/mentor/chat returns 400 when message is missing or invalid', async () => {
    const app = require(serverPath);
    const resEmpty = await request(app).post('/api/mentor/chat').send({});
    expect(resEmpty.status).toBe(400);
    expect(resEmpty.body.error).toMatch(/message is required/i);

    const resNonString = await request(app).post('/api/mentor/chat').send({ message: 123 });
    expect(resNonString.status).toBe(400);
  });

  it('POST /api/mentor/chat uses mocked live Gemini API when key is set and handles 404 model fallback', async () => {
    process.env.GEMINI_API_KEY = 'test-mock-key-never-real';
    process.env.GEMINI_MODEL = 'gemini-2.5-flash';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: async () => 'Model not found',
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [{ text: '## Study Plan\n\n- Practice calculus\n- Build a small Python script' }],
              },
            },
          ],
        }),
      });

    global.fetch = fetchMock;

    // Prevent dotenv from overwriting our test env vars with local .env
    const dotenv = require('dotenv');
    vi.spyOn(dotenv, 'config').mockImplementation(() => ({ parsed: {} }));

    const app = require(serverPath);
    const res = await request(app)
      .post('/api/mentor/chat')
      .send({
        message: 'How should I study Mathematics?',
        preferredLanguage: 'en',
        profile: { name: 'Ananya', educationalStage: 'undergraduate', country: 'India' },
      });

    expect(res.status).toBe(200);
    expect(res.body.mode).toBe('live-gemini');
    expect(res.body.reply).toContain('Practice calculus');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toContain('gemini-3.5-flash-lite');
  });

  it('POST /api/mentor/chat gracefully falls back to demo-assistant when Gemini API fails', async () => {
    process.env.GEMINI_API_KEY = 'test-mock-key-never-real';
    process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';

    global.fetch = vi.fn().mockRejectedValueOnce(new Error('Network down'));

    const dotenv = require('dotenv');
    vi.spyOn(dotenv, 'config').mockImplementation(() => ({ parsed: {} }));

    const app = require(serverPath);
    const res = await request(app)
      .post('/api/mentor/chat')
      .send({
        message: 'Compare Data Science vs Software Engineering',
        profile: { name: 'Aarav', educationalStage: 'undergraduate', country: 'India' },
      });

    expect(res.status).toBe(200);
    expect(res.body.mode).toBe('demo-assistant');
    expect(res.body.fallbackReason).toMatch(/network or api error/i);
    expect(res.body.reply.length).toBeGreaterThan(20);
  });
});

