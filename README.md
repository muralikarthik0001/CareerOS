# CareerOS — From Career Confusion to Career Clarity

A personalized AI-powered career guidance, learning consistency, and student development platform built with **React, TypeScript, Vite, Tailwind CSS, Recharts, Node.js, Express, and Google Gemini API**.

---

## Key Features

1. **Editorial Landing Page & Personalized Multi-Step Onboarding**
   - Stage-aware onboarding for School, Intermediate/Higher Secondary, Undergraduate, Postgraduate, and Career Switchers.
   - Conditional academic context, favourite subjects, personal interests, challenges, and choice of Anime Study Companion (**Aiko** or **Ren**).
   - **Demo Student Mode** (`Aarav Menon`) for instant judge evaluation without overwriting an existing custom profile without consent.

2. **Career Navigator (Multi-Branch Exploration)**
   - Traces **Interests → Subjects → Choices → Degrees → Skills → Careers → Further Opportunities**.
   - Region-aware educational routes, entrance exam context, starter projects, indicative salary ranges (clearly labelled indicative), and **side-by-side comparison** of up to 3 careers.

3. **Context-Aware AI Personal Mentor (Google Gemini + Honest Demo Fallback)**
   - Server-side Express integration (`/api/mentor/chat`) using Google AI Studio `GEMINI_API_KEY`.
   - Uses the student's profile, educational stage, streak, saved careers, and Exam Mode.
   - When `GEMINI_API_KEY` is not set, runs in an explicitly labelled **Demo Assistant Mode**—never misrepresenting demo output as live Gemini responses.

4. **Expressive Anime Companion**
   - Original SVG character presentation for **Aiko** (girl) and **Ren** (boy) with 7 dynamic expression states (*Happy, Excited, Focused, Thinking, Encouraging, Celebrating, Supportive*).
   - Reacts to streaks, exam mode, milestones, and inactivity without guilt.

5. **Learning Hub & Honest Streak System**
   - 1–2 minute challenges (Mathematics, Programming, Subject Revision, Career Awareness, Reasoning) with instant feedback, explanations, and duplicate-XP prevention.
   - **Streak Integrity:** Logging in alone never advances a streak; only completed challenges or logged learning sessions count toward local calendar dates.

6. **Rewards Marketplace, Student Portfolio & Opportunities Hub**
   - **Rewards:** Demonstration catalogue with point-balance validation, confirmation dialog, duplicate-redemption prevention, and redemption history.
   - **Portfolio:** Full CRUD for projects, skills, certifications, competitions, courses, and milestones with an Editorial Dossier Preview mode.
   - **Opportunities:** Searchable, filterable hub clearly distinguishing sample listings from verified open portals.

---

## Setup & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional for Live Gemini)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your Google AI Studio Gemini API key to `.env`:
```env
GEMINI_API_KEY=your_google_ai_studio_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```
> **Note:** If `GEMINI_API_KEY` is left blank, CareerOS automatically starts in **Demo Assistant Mode** so every feature works out of the box.

### 3. Run Development Server (Frontend + Backend)
```bash
npm run dev
```
- Frontend (Vite): `http://localhost:5173`
- Backend (Express): `http://localhost:3001` (proxied via `/api`)

### 4. Production Build
```bash
npm run build
```

