import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  MessageSquare,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { AnimePortrait } from '../components/AnimeCompanion';
import { useCareerOS } from '../context/CareerOSContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, loadDemoStudent } = useCareerOS();
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  const hasCustomProfile = Boolean(state.profile?.onboardingCompleted && !state.profile.isDemoProfile);

  const handleGetStarted = () => {
    if (state.profile?.onboardingCompleted) {
      navigate('/app/dashboard');
    } else {
      navigate('/onboarding');
    }
  };

  const handleTryDemo = () => {
    if (hasCustomProfile && !confirmOverwrite) {
      setConfirmOverwrite(true);
      return;
    }
    loadDemoStudent(true);
    navigate('/app/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8F6EF] text-[#252824]">
      {/* Navigation */}
      <header className="sticky top-0 z-30 bg-[#F8F6EF]/90 backdrop-blur-md border-b border-[#D9CFC0]">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Logo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-[#5C615A] font-medium">
            <a href="#problem-solution" className="hover:text-[#153D36] transition-colors">
              Why CareerOS
            </a>
            <a href="#how-it-works" className="hover:text-[#153D36] transition-colors">
              How It Works
            </a>
            <a href="#mentor-companion" className="hover:text-[#153D36] transition-colors">
              AI Mentor & Companion
            </a>
            <a href="#features" className="hover:text-[#153D36] transition-colors">
              Learning & Portfolio
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <button
              onClick={handleTryDemo}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-[#E9E2D5]/60 hover:bg-[#E9E2D5] text-[#252824] transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#153D36]" />
              Try Demo Student
            </button>
            <button
              onClick={handleGetStarted}
              className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl bg-[#153D36] text-[#F8F6EF] hover:bg-[#1F534A] transition-colors shadow-sm cursor-pointer"
            >
              {state.profile?.onboardingCompleted ? 'Open Dashboard' : 'Get Started'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Confirm Demo Overwrite Banner if custom profile exists */}
      {confirmOverwrite && (
        <div className="bg-[#F3E5DE] border-b border-[#C78368]/40 px-5 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              You already have an existing student profile (<strong>{state.profile?.name}</strong>). Load the Demo Student profile anyway?
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmOverwrite(false)}
                className="px-3 py-1 rounded-lg border border-[#D9CFC0] bg-[#F8F6EF] text-xs font-medium cursor-pointer"
              >
                Keep My Profile
              </button>
              <button
                onClick={() => {
                  loadDemoStudent(true);
                  setConfirmOverwrite(false);
                  navigate('/app/dashboard');
                }}
                className="px-3 py-1 rounded-lg bg-[#153D36] text-[#F8F6EF] text-xs font-medium cursor-pointer"
              >
                Load Demo Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-5 pt-14 pb-20 md:pt-20 md:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9E2D5] border border-[#D9CFC0] text-xs font-medium text-[#153D36]">
              <Sparkles className="w-3.5 h-3.5 text-[#C78368]" />
              CareerOS — From Career Confusion to Career Clarity
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.12] tracking-tight text-[#252824]">
              Guidance that grows with your{' '}
              <span className="text-[#153D36] italic font-medium">curiosity</span>, stage, and ambition.
            </h1>

            <p className="text-base sm:text-lg text-[#5C615A] leading-relaxed max-w-2xl">
              Students rarely struggle from a lack of effort—they struggle because educational choices,
              skills, and real career paths feel disconnected. CareerOS unites a{' '}
              <strong className="text-[#252824] font-medium">branched Career Navigator</strong>, a{' '}
              <strong className="text-[#252824] font-medium">context-aware Gemini AI Mentor</strong>,
              an <strong className="text-[#252824] font-medium">expressive Anime Study Companion</strong>,
              and <strong className="text-[#252824] font-medium">2-minute daily learning</strong> in one calm workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#153D36] text-[#F8F6EF] font-medium hover:bg-[#1F534A] transition-all shadow-sm cursor-pointer"
              >
                {state.profile?.onboardingCompleted ? 'Continue to Workspace' : 'Start Personalized Onboarding'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleTryDemo}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#D9CFC0] bg-[#F8F6EF] hover:bg-[#E9E2D5]/70 font-medium text-[#252824] transition-colors cursor-pointer"
              >
                Explore Live Demo (Aarav)
              </button>
            </div>

            <div className="pt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#5C615A]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#153D36]" /> School to Postgraduate & Career Switchers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#153D36]" /> Works with or without Gemini API key
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#153D36]" /> Honest streak & milestone system
              </span>
            </div>
          </div>

          {/* Editorial Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#E9E2D5]/55 border border-[#D9CFC0] rounded-3xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#D9CFC0] pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#5C615A] font-medium">
                    Example Student Journey
                  </p>
                  <p className="font-serif text-lg font-semibold text-[#252824]">
                    Mathematics → Multi-Branch Clarity
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#DCE3D7] text-[#153D36] font-medium">
                  Interactive
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                {[
                  { label: 'Interests', value: 'Patterns, Logic & Real-World Decisions' },
                  { label: 'Subjects', value: 'Mathematics · Statistics · Economics · CS' },
                  { label: 'Pathway Branches', value: 'Data Science · Quant Finance · Software AI' },
                  { label: 'Proof of Work', value: 'Starter Projects, Internships & Portfolio' },
                ].map((row, idx) => (
                  <div
                    key={row.label}
                    className="flex items-start gap-3 bg-[#F8F6EF] border border-[#D9CFC0]/80 rounded-xl p-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#153D36] text-[#F8F6EF] text-xs flex items-center justify-center shrink-0 font-medium">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs font-medium text-[#5C615A]">{row.label}</p>
                      <p className="text-sm font-medium text-[#252824]">{row.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3.5 bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-3.5">
                <AnimePortrait gender="girl" mood="happy" size="sm" />
                <div className="text-xs leading-relaxed text-[#252824]">
                  <p className="font-semibold text-[#153D36] mb-0.5">Aiko · Study Companion</p>
                  “You don’t need to pick one rigid label today. Let’s compare two branches side-by-side.”
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section id="problem-solution" className="border-y border-[#D9CFC0] bg-[#E9E2D5]/40 py-16">
        <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-8">
          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-7">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C78368]">
              The Problem
            </span>
            <h2 className="font-serif text-2xl font-semibold mt-2 mb-3">
              Fragmented advice & one-size-fits-all pressure
            </h2>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Students are told to “pick a career” before understanding how school subjects connect
              to degrees, alternative routes, or day-to-day work. Generic chatbots forget your stage,
              and streak apps punish you for taking a breather during exams.
            </p>
          </div>
          <div className="bg-[#153D36] text-[#F8F6EF] rounded-2xl p-7">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#A8B7A0]">
              The CareerOS Solution
            </span>
            <h2 className="font-serif text-2xl font-semibold mt-2 mb-3">
              Structured exploration meets compassionate momentum
            </h2>
            <p className="text-sm text-[#DCE3D7] leading-relaxed">
              CareerOS adapts to your educational stage and region, maps multi-branch pathways from
              your interests, pairs you with a proactive Gemini AI mentor and expressive companion,
              and rewards genuine 1–2 minute daily learning—never empty logins.
            </p>
          </div>
        </div>
      </section>

      {/* How CareerOS Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-5 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36] mb-2">
            How CareerOS Works
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
            Four connected pillars from discovery to proof of work
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: GraduationCap,
              step: '01',
              title: 'Stage-Aware Onboarding',
              desc: 'School, Intermediate, UG, PG, or Career Switcher—questions and pathways adapt to your exact stage and region.',
            },
            {
              icon: Compass,
              step: '02',
              title: 'Career Navigator',
              desc: 'Trace Interests → Subjects → Degrees → Skills → Roles, and compare up to 3 careers side-by-side.',
            },
            {
              icon: MessageSquare,
              step: '03',
              title: 'Proactive AI Mentor',
              desc: 'Powered by Google Gemini (with honest Demo Mode fallback) using your live profile, goals, and exam mode.',
            },
            {
              icon: Flame,
              step: '04',
              title: '2-Min Daily Learning',
              desc: 'Short subject quizzes & reasoning sprints earn XP, unlock badges, and build verifiable portfolio momentum.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 hover:border-[#153D36]/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#DCE3D7] text-[#153D36] flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-serif text-sm text-[#5C615A]">{item.step}</span>
              </div>
              <h3 className="font-serif text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-[#5C615A] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI Mentor & Anime Companion */}
      <section id="mentor-companion" className="bg-[#E9E2D5]/45 border-y border-[#D9CFC0] py-20">
        <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C78368]">
              Signature Experience
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              An AI Mentor that remembers your journey, and a Companion that reacts to it.
            </h2>
            <p className="text-sm sm:text-base text-[#5C615A] leading-relaxed">
              Choose between <strong className="text-[#252824]">Aiko</strong> or{' '}
              <strong className="text-[#252824]">Ren</strong> during onboarding. Your companion
              dynamically shifts between 7 expressive states—<em>Happy, Excited, Focused, Thinking,
              Encouraging, Celebrating, and Supportive</em>—responding to your streaks, exam mode,
              and milestones without guilt or clutter.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-sm">
              <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-xl p-4">
                <p className="font-semibold text-[#153D36]">Context-Aware Gemini</p>
                <p className="text-xs text-[#5C615A] mt-1">
                  Server-side API integration with transparent Demo Assistant fallback.
                </p>
              </div>
              <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-xl p-4">
                <p className="font-semibold text-[#153D36]">Exam Focus Mode</p>
                <p className="text-xs text-[#5C615A] mt-1">
                  Companion puts on study glasses and shifts to calm 1–2 min recall prompts.
                </p>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 flex flex-col items-center text-center space-y-3">
              <AnimePortrait gender="girl" mood="celebrating" size="lg" />
              <div>
                <h3 className="font-serif text-lg font-semibold">Aiko</h3>
                <p className="text-xs text-[#5C615A]">Warm, encouraging & celebratory</p>
              </div>
            </div>
            <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 flex flex-col items-center text-center space-y-3">
              <AnimePortrait gender="boy" mood="focused" size="lg" />
              <div>
                <h3 className="font-serif text-lg font-semibold">Ren</h3>
                <p className="text-xs text-[#5C615A]">Calm, analytical & focused</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning, Rewards, Portfolio & Opportunities */}
      <section id="features" className="max-w-6xl mx-auto px-5 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 space-y-3">
            <BookOpen className="w-6 h-6 text-[#153D36]" />
            <h3 className="font-serif text-xl font-semibold">Learning Hub & Honest Streaks</h3>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              1–2 minute challenges in Mathematics, Programming, Revision, and Reasoning. Logging in
              never fakes a streak—only real completed learning counts.
            </p>
          </div>
          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 space-y-3">
            <Award className="w-6 h-6 text-[#C78368]" />
            <h3 className="font-serif text-xl font-semibold">Rewards Marketplace</h3>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Spend earned learning points in a clearly labelled demonstration marketplace for
              notebooks, study playbooks, books, and apparel.
            </p>
          </div>
          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 space-y-3">
            <Briefcase className="w-6 h-6 text-[#153D36]" />
            <h3 className="font-serif text-xl font-semibold">Portfolio & Opportunities</h3>
            <p className="text-sm text-[#5C615A] leading-relaxed">
              Document projects, certifications, and milestones in an editorial portfolio, and
              filter sample internships, scholarships, and open courses.
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <div className="bg-[#153D36] text-[#F8F6EF] rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-serif text-3xl font-semibold">
              Ready to turn career confusion into clarity?
            </h2>
            <p className="text-sm text-[#DCE3D7]">
              Complete the 60-second personalized onboarding or jump straight into the preloaded
              judge demonstration profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleGetStarted}
              className="px-6 py-3 rounded-xl bg-[#F8F6EF] text-[#153D36] font-semibold text-sm hover:bg-[#E9E2D5] transition-colors cursor-pointer"
            >
              Get Started Now
            </button>
            <button
              onClick={handleTryDemo}
              className="px-5 py-3 rounded-xl border border-[#A8B7A0]/50 text-[#F8F6EF] font-medium text-sm hover:bg-[#1F534A] transition-colors cursor-pointer"
            >
              Launch Demo Student
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#D9CFC0] py-8 text-xs text-[#5C615A]">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>CareerOS — From Career Confusion to Career Clarity.</span>
          </div>
          <p>
            Built with React, TypeScript, Express & Google Gemini API (with transparent Demo Mode).
          </p>
        </div>
      </footer>
    </div>
  );
};

