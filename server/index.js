const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), override: true });

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_MODEL = (process.env.GEMINI_MODEL || FALLBACK_MODEL).trim();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(GEMINI_API_KEY),
    model: GEMINI_MODEL,
    mode: GEMINI_API_KEY ? 'live-gemini' : 'demo-assistant',
  });
});

function buildSystemInstruction(profile, contextSummary, preferredLanguage) {
  const name = profile?.name || 'Student';
  const stage = profile?.educationalStage || 'student';
  const region = [profile?.region, profile?.country].filter(Boolean).join(', ') || 'Global';
  const subjects = (profile?.favouriteSubjects || []).join(', ') || 'General studies';
  const interests = (profile?.interests || []).join(', ') || 'Exploring options';
  const ambitions = (profile?.careerAmbitions || []).join(', ') || 'Discovering clarity';
  const challenges = (profile?.currentChallenges || []).join(', ') || 'None specified';
  const examMode = profile?.examMode ? 'ACTIVE (prioritize calm, focused 1-2 minute revision and exam strategy)' : 'Inactive';
  const langMap = { en: 'English', te: 'Telugu', hi: 'Hindi' };
  const responseLanguage = langMap[preferredLanguage] || 'English';

  return `You are the CareerOS AI Personal Mentor — a warm, thoughtful, editorial-grade academic and career mentor.
Student Profile:
- Name: ${name}
- Educational Stage: ${stage} (${profile?.currentClassOrYear || 'Not specified'})
- Location: ${region}
- Favourite Subjects: ${subjects}
- Interests: ${interests}
- Career Ambitions: ${ambitions}
- Current Challenges: ${challenges}
- Exam Preparation Mode: ${examMode}
- Preferred Response Language: ${responseLanguage}

Current Progress Context:
${contextSummary || 'New session.'}

Guidelines:
1. Respond in ${responseLanguage} (using natural, clear wording).
2. Tailor all educational pathways, entrance exam mentions, and advice to the student's educational stage (${stage}) and region (${region}).
3. Never invent official exam dates, cutoffs, admission guarantees, or fabricated statistics. Label any salary or timeline figures as indicative.
4. Be encouraging, structured, and non-judgmental. Never shame the student for missed days.
5. Keep responses concise, actionable, and well-structured with clear next steps.
6. Do not claim guaranteed admission or employment.`;
}

function generateDemoMentorResponse(message, profile, contextSummary) {
  const q = (message || '').toLowerCase();
  const name = profile?.name || 'there';
  const stage = profile?.educationalStage || 'undergraduate';
  const region = profile?.country || 'your region';
  const subjects = profile?.favouriteSubjects?.length
    ? profile.favouriteSubjects.join(', ')
    : 'your favourite subjects';
  const ambitions = profile?.careerAmbitions?.length
    ? profile.careerAmbitions.join(', ')
    : 'your target roles';

  if (q.includes('exam') || q.includes('study') || q.includes('revision') || profile?.examMode) {
    return {
      reply: `**[Demo Assistant Mode — Live Gemini API key not configured]**\n\nHi ${name}, since you're focusing on exam readiness at the **${stage}** level, here is a calm, high-leverage 20-minute study structure:\n\n1. **Warm-up (2 mins):** Complete one quick **Subject Revision** or **Reasoning** challenge in the Learning Hub to build momentum without overwhelm.\n2. **Active Recall (12 mins):** Pick one core concept from ${subjects} and write down everything you remember on a blank page before checking notes.\n3. **Targeted Fix (6 mins):** Review only the gaps you spotted.\n\n*Tip:* Consistency beats marathon cramming. Even a 2-minute daily challenge keeps your learning streak alive.`,
      suggestedActions: [
        'Give me a 2-minute practice question',
        'Help me build a 7-day revision plan',
        'How do I stay calm before exams?',
      ],
    };
  }

  if (q.includes('compar') || q.includes('vs') || q.includes('career') || q.includes('path')) {
    return {
      reply: `**[Demo Assistant Mode — Live Gemini API key not configured]**\n\nGreat question, ${name}. Looking at your interest in **${subjects}** and goals around **${ambitions}** (${region} context):\n\n- **Branch 1 — Analytical & Quantitative:** Paths like Data Science, Economics, or Software Engineering reward strong problem-solving and structured thinking.\n- **Branch 2 — Applied & Human-Centered:** Paths like Product Design, Policy, or Management combine domain knowledge with communication and systems thinking.\n\n**Recommended Next Step:** Open the **Career Navigator** and use the **Compare Pathways** drawer to place two options side-by-side—check their prerequisite subjects, indicative timelines, and starter projects before committing.`,
      suggestedActions: [
        'Compare Data Science vs Software Engineering',
        'What projects should I build next?',
        'Show me alternative routes into tech',
      ],
    };
  }

  if (q.includes('practice') || q.includes('question') || q.includes('quiz')) {
    return {
      reply: `**[Demo Assistant Mode — Live Gemini API key not configured]**\n\nHere is a quick 1-minute reasoning check tailored for your **${stage}** journey:\n\n**Question:** You have 4 hours a week to build career readiness alongside classes. Which allocation yields the strongest compounding portfolio over 12 weeks?\n- A) 4 hours reading theory passively\n- B) 2 hours core skill practice + 2 hours building one small verifiable project\n- C) Switching topics every week\n\n**Answer:** **B**. Pairing focused fundamentals with a tangible artifact gives you something real to add to your **Student Portfolio**.\n\nHead to the **Learning Hub** to earn XP and keep your streak going!`,
      suggestedActions: [
        'Explain a core concept in Mathematics',
        'Suggest a starter portfolio project',
        'Review my weekly progress',
      ],
    };
  }

  return {
    reply: `**[Demo Assistant Mode — Live Gemini API key not configured]**\n\nHello ${name}! Based on your profile (**${stage}** in **${region}**, interested in **${subjects}**), here is where we can focus right now:\n\n- **Clarity:** Explore 2–3 branches in the **Career Navigator** to see how your subjects connect to degrees, skills, and real roles.\n- **Momentum:** Complete today's 2-minute challenge in the **Learning Hub** to earn XP and advance your streak.\n- **Proof of Work:** Log one project, course, or milestone in your **Portfolio**.\n\n*(Context noted: ${contextSummary || 'Ready to begin'})*`,
    suggestedActions: [
      'Which careers match my favourite subjects?',
      'Build me a 15-minute daily study plan',
      'What portfolio project fits my stage?',
    ],
  };
}

app.post('/api/mentor/chat', async (req, res) => {
  const { message, profile, contextSummary, history, preferredLanguage } = req.body || {};

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required.' });
  }

  if (!GEMINI_API_KEY) {
    const demo = generateDemoMentorResponse(message, profile, contextSummary);
    return res.json({
      ...demo,
      mode: 'demo-assistant',
      disclaimer: 'Demo Assistant response (configure GEMINI_API_KEY in .env for live Gemini responses).',
    });
  }

  try {
    const systemInstruction = buildSystemInstruction(profile, contextSummary, preferredLanguage);
    const formattedHistory = Array.isArray(history)
      ? history.slice(-8).map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.content }],
        }))
      : [];

    const contents = [
      ...formattedHistory,
      { role: 'user', parts: [{ text: message }] },
    ];

    const callGemini = async (modelName) => {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName
      )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

      return fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1600,
          },
        }),
      });
    };

    let activeModel = GEMINI_MODEL;
    let response = await callGemini(activeModel);

    if (response.status === 404 && activeModel !== FALLBACK_MODEL) {
      console.warn(`Model ${activeModel} returned 404; retrying with ${FALLBACK_MODEL}.`);
      activeModel = FALLBACK_MODEL;
      response = await callGemini(activeModel);
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API error:', response.status, errText);
      const demo = generateDemoMentorResponse(message, profile, contextSummary);
      return res.json({
        ...demo,
        reply: demo.reply.replace(
          'Live Gemini API key not configured',
          `Gemini API returned ${response.status} fallback`
        ),
        mode: 'demo-assistant',
        fallbackReason: `Gemini API returned ${response.status}. Showing Demo Assistant fallback.`,
      });
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ||
      'I could not generate a response right now. Please try again.';

    return res.json({
      reply: text,
      mode: 'live-gemini',
      suggestedActions: [
        'Suggest my next learning step',
        'Compare two career paths for me',
        'Give me a quick practice question',
      ],
    });
  } catch (err) {
    console.error('Gemini request failed:', err);
    const demo = generateDemoMentorResponse(message, profile, contextSummary);
    return res.json({
      ...demo,
      mode: 'demo-assistant',
      fallbackReason: 'Network or API error; switched to Demo Assistant.',
    });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
    console.log(
      GEMINI_API_KEY
        ? `Gemini AI: LIVE mode (${GEMINI_MODEL})`
        : 'Gemini AI: DEMO ASSISTANT mode (set GEMINI_API_KEY in .env for live Gemini)'
    );
  });
}

module.exports = app;

