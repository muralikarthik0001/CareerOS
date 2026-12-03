import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles, UserCheck } from 'lucide-react';
import { EducationalStage, StudentProfile } from '../types';
import { createEmptyProfile } from '../services/storage';
import { useCareerOS } from '../context/CareerOSContext';
import { Logo } from '../components/Logo';
import { AnimePortrait } from '../components/AnimeCompanion';

const STAGES: { value: EducationalStage; label: string; hint: string; classOptions: string[] }[] = [
  {
    value: 'school',
    label: 'School Student (Classes 8–10)',
    hint: 'Focuses on stream selection, foundational subjects, and early curiosity.',
    classOptions: ['Class 8', 'Class 9', 'Class 10'],
  },
  {
    value: 'intermediate',
    label: 'Intermediate / Higher Secondary (11–12)',
    hint: 'Focuses on subject streams, entrance pathways, and undergraduate degree choices.',
    classOptions: ['Class 11 (MPC/PCM)', 'Class 11 (BiPC/PCB)', 'Class 11 (Commerce/Humanities)', 'Class 12'],
  },
  {
    value: 'undergraduate',
    label: 'Undergraduate Student',
    hint: 'Focuses on specializations, portfolio projects, internships, and career branching.',
    classOptions: ['1st Year UG', '2nd Year UG', '3rd Year UG', '4th / Final Year UG'],
  },
  {
    value: 'postgraduate',
    label: 'Postgraduate / Master’s / PhD',
    hint: 'Focuses on research depth, advanced specializations, fellowships, and leadership roles.',
    classOptions: ['1st Year PG / Master’s', '2nd Year PG / Master’s', 'Doctoral / Research Scholar'],
  },
  {
    value: 'career-switcher',
    label: 'Career Explorer / Switcher',
    hint: 'Focuses on transferable skills, alternative routes, and structured transition plans.',
    classOptions: ['Early-Career Transition', 'Graduate Exploring Options', 'Returning Learner'],
  },
];

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Statistics',
  'Psychology',
  'Design',
  'Commerce / Accountancy',
  'Literature / Writing',
];

const INTEREST_OPTIONS = [
  'Data & Patterns',
  'Building Products',
  'AI & Technology',
  'Research',
  'Design & Craft',
  'Markets & Policy',
  'Healthcare & Biology',
  'Climate & Sustainability',
  'Communication',
  'Problem Solving',
];

const CHALLENGE_OPTIONS = [
  'Too many career choices, unclear where to start',
  'Balancing exam prep with skill building',
  'Knowing which projects or internships matter',
  'Staying consistent without burning out',
  'Understanding entrance exams & eligibility',
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { completeOnboarding, loadDemoStudent } = useCareerOS();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<StudentProfile>(() => createEmptyProfile());
  const [customAmbition, setCustomAmbition] = useState('');
  const [error, setError] = useState('');

  const selectedStageMeta = STAGES.find((s) => s.value === form.educationalStage) || STAGES[2];

  const toggleArrayField = (
    field: 'favouriteSubjects' | 'interests' | 'currentChallenges' | 'learningPreferences',
    value: string
  ) => {
    setForm((prev) => {
      const list = prev[field];
      const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
      return { ...prev, [field]: next };
    });
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!form.name.trim()) {
        setError('Please enter your name so your mentor and companion can address you.');
        return;
      }
      if (!form.country.trim()) {
        setError('Please enter your country so educational guidance is tailored appropriately.');
        return;
      }
    }
    if (step === 3 && form.favouriteSubjects.length === 0 && form.interests.length === 0) {
      setError('Select at least one subject or interest so CareerOS can recommend pathways.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleFinish = () => {
    const finalAmbitions = customAmbition.trim()
      ? Array.from(new Set([...form.careerAmbitions, customAmbition.trim()]))
      : form.careerAmbitions;

    completeOnboarding({
      ...form,
      careerAmbitions: finalAmbitions,
      companionName: form.companionName.trim() || (form.companion === 'girl' ? 'Aiko' : 'Ren'),
    });
    navigate('/app/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8F6EF] text-[#252824] flex flex-col">
      <header className="border-b border-[#D9CFC0] bg-[#F8F6EF]">
        <div className="max-w-4xl mx-auto px-5 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="cursor-pointer">
            <Logo />
          </button>
          <button
            onClick={() => {
              loadDemoStudent(true);
              navigate('/app/dashboard');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-[#E9E2D5]/60 hover:bg-[#E9E2D5] cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#153D36]" />
            Skip with Demo Student (Aarav)
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-10">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C615A] mb-2">
            <span>Step {step} of 4</span>
            <span>{Math.round((step / 4) * 100)}% complete</span>
          </div>
          <div className="h-2 bg-[#E9E2D5] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#153D36] transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-3xl p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-[#F3E5DE] border border-[#C78368]/50 text-sm text-[#7A3E26]">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Let’s personalize CareerOS</h1>
                <p className="text-sm text-[#5C615A] mt-1">
                  Your location and background help us adapt educational pathways accurately.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Ananya Rao"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                    Age Range
                  </label>
                  <select
                    value={form.ageRange}
                    onChange={(e) => setForm({ ...form, ageRange: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                  >
                    <option value="13-15">13–15</option>
                    <option value="16-17">16–17</option>
                    <option value="18-21">18–21</option>
                    <option value="22-25">22–25</option>
                    <option value="26+">26+</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                    Country *
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    placeholder="e.g., India, United States, UK"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                    State / Region
                  </label>
                  <input
                    type="text"
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    placeholder="e.g., Karnataka, California"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Your Educational Stage</h1>
                <p className="text-sm text-[#5C615A] mt-1">
                  Questions and career guidance adapt automatically to your current stage.
                </p>
              </div>

              <div className="space-y-2.5">
                {STAGES.map((st) => {
                  const active = form.educationalStage === st.value;
                  return (
                    <button
                      type="button"
                      key={st.value}
                      onClick={() =>
                        setForm({
                          ...form,
                          educationalStage: st.value,
                          currentClassOrYear: st.classOptions[0],
                        })
                      }
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#153D36] bg-[#DCE3D7]/45'
                          : 'border-[#D9CFC0] hover:bg-[#E9E2D5]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-[#252824]">{st.label}</span>
                        {active && <Check className="w-4 h-4 text-[#153D36]" />}
                      </div>
                      <p className="text-xs text-[#5C615A] mt-1">{st.hint}</p>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                  Current Class / Year / Track
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {selectedStageMeta.classOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setForm({ ...form, currentClassOrYear: opt })}
                      className={`text-xs px-3 py-1.5 rounded-lg border cursor-pointer ${
                        form.currentClassOrYear === opt
                          ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                          : 'border-[#D9CFC0] bg-white/60 text-[#252824]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={form.currentClassOrYear}
                  onChange={(e) => setForm({ ...form, currentClassOrYear: e.target.value })}
                  placeholder="Or type your exact course / semester"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Subjects, Interests & Challenges</h1>
                <p className="text-sm text-[#5C615A] mt-1">
                  Pick what sparks your curiosity—CareerOS will map multiple branches, not a single box.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C615A] mb-2">
                  Favourite Subjects
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subj) => {
                    const selected = form.favouriteSubjects.includes(subj);
                    return (
                      <button
                        type="button"
                        key={subj}
                        onClick={() => toggleArrayField('favouriteSubjects', subj)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                            : 'bg-white/60 border-[#D9CFC0] text-[#252824] hover:bg-[#E9E2D5]'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C615A] mb-2">
                  Personal Interests
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const selected = form.interests.includes(item);
                    return (
                      <button
                        type="button"
                        key={item}
                        onClick={() => toggleArrayField('interests', item)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#C78368] text-[#F8F6EF] border-[#C78368]'
                            : 'bg-white/60 border-[#D9CFC0] text-[#252824] hover:bg-[#E9E2D5]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C615A] mb-2">
                  Current Challenges (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {CHALLENGE_OPTIONS.map((ch) => {
                    const selected = form.currentChallenges.includes(ch);
                    return (
                      <button
                        type="button"
                        key={ch}
                        onClick={() => toggleArrayField('currentChallenges', ch)}
                        className={`text-xs px-3 py-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#E9E2D5] border-[#153D36] text-[#153D36] font-medium'
                            : 'bg-white/60 border-[#D9CFC0] text-[#5C615A]'
                        }`}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                  Any Career Ambition or Role You’re Curious About? (Optional)
                </label>
                <input
                  type="text"
                  value={customAmbition}
                  onChange={(e) => setCustomAmbition(e.target.value)}
                  placeholder="e.g., Data Scientist, Product Designer, Research Fellow"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-fade-in-up">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Choose Your Study Companion</h1>
                <p className="text-sm text-[#5C615A] mt-1">
                  Your companion reacts to your learning streaks, exam mode, and milestones.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    gender: 'girl' as const,
                    defaultName: 'Aiko',
                    desc: 'Warm, encouraging & celebratory. Great for steady daily momentum.',
                  },
                  {
                    gender: 'boy' as const,
                    defaultName: 'Ren',
                    desc: 'Calm, structured & analytical. Great for focused problem solving.',
                  },
                ].map((opt) => {
                  const selected = form.companion === opt.gender;
                  return (
                    <button
                      type="button"
                      key={opt.gender}
                      onClick={() =>
                        setForm({
                          ...form,
                          companion: opt.gender,
                          companionName: opt.defaultName,
                        })
                      }
                      className={`p-5 rounded-2xl border text-left flex flex-col items-center transition-all cursor-pointer ${
                        selected
                          ? 'border-[#153D36] bg-[#DCE3D7]/45 shadow-sm'
                          : 'border-[#D9CFC0] hover:bg-[#E9E2D5]/50'
                      }`}
                    >
                      <AnimePortrait gender={opt.gender} mood="happy" size="lg" />
                      <h3 className="font-serif text-xl font-semibold mt-3">{opt.defaultName}</h3>
                      <span className="text-xs uppercase tracking-wider text-[#153D36] font-medium">
                        {opt.gender === 'girl' ? 'Girl Companion' : 'Boy Companion'}
                      </span>
                      <p className="text-xs text-[#5C615A] text-center mt-2">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C615A] mb-1.5">
                  Companion Name
                </label>
                <input
                  type="text"
                  value={form.companionName}
                  onChange={(e) => setForm({ ...form, companionName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9CFC0] bg-white/70 text-sm focus:outline-none focus:border-[#153D36]"
                />
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#D9CFC0]">
            <button
              type="button"
              onClick={() => (step === 1 ? navigate('/') : setStep((s) => s - 1))}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C615A] hover:text-[#252824] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {step === 1 ? 'Back to Home' : 'Previous'}
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium hover:bg-[#1F534A] transition-colors cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium hover:bg-[#1F534A] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Enter CareerOS
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

