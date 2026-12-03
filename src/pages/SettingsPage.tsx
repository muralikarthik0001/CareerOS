import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Save, UserCheck } from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { AnimePortrait } from '../components/AnimeCompanion';
import { VoiceSettingsPanel } from '../components/VoiceSettingsPanel';
import { CompanionGender, EducationalStage } from '../types';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateProfile, loadDemoStudent, resetAllData } = useCareerOS();
  const profile = state.profile;

  const [name, setName] = useState(profile?.name || '');
  const [country, setCountry] = useState(profile?.country || '');
  const [region, setRegion] = useState(profile?.region || '');
  const [stage, setStage] = useState<EducationalStage>(profile?.educationalStage || 'undergraduate');
  const [classOrYear, setClassOrYear] = useState(profile?.currentClassOrYear || '');
  const [subjectsText, setSubjectsText] = useState((profile?.favouriteSubjects || []).join(', '));
  const [ambitionsText, setAmbitionsText] = useState((profile?.careerAmbitions || []).join(', '));
  const [companion, setCompanion] = useState<CompanionGender>(profile?.companion || 'girl');
  const [companionName, setCompanionName] = useState(profile?.companionName || 'Aiko');
  const [dailyReminders, setDailyReminders] = useState(profile?.notifications.dailyReminders ?? true);
  const [mentorNudges, setMentorNudges] = useState(profile?.notifications.mentorNudges ?? true);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Student',
      country: country.trim() || 'India',
      region: region.trim(),
      educationalStage: stage,
      currentClassOrYear: classOrYear.trim(),
      favouriteSubjects: subjectsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      careerAmbitions: ambitionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      companion,
      companionName: companionName.trim() || (companion === 'girl' ? 'Aiko' : 'Ren'),
      notifications: {
        dailyReminders,
        mentorNudges,
        opportunityAlerts: profile?.notifications.opportunityAlerts ?? true,
      },
    });
  };

  return (
    <div className="space-y-7 max-w-3xl animate-fade-in-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
          Preferences & Data Persistence
        </p>
        <h1 className="font-serif text-3xl font-semibold mt-1">Settings</h1>
        <p className="text-sm text-[#5C615A] mt-1">
          Update your profile, switch companions, or manage demonstration data.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-serif text-xl font-semibold">Student Profile</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-medium text-[#5C615A] mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C615A] mb-1">Educational Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as EducationalStage)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            >
              <option value="school">School Student</option>
              <option value="intermediate">Intermediate / Higher Secondary</option>
              <option value="undergraduate">Undergraduate</option>
              <option value="postgraduate">Postgraduate</option>
              <option value="career-switcher">Career Explorer / Switcher</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C615A] mb-1">Country</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C615A] mb-1">Region / State</label>
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#5C615A] mb-1">
              Class / Course / Year
            </label>
            <input
              type="text"
              value={classOrYear}
              onChange={(e) => setClassOrYear(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#5C615A] mb-1">
              Favourite Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#5C615A] mb-1">
              Career Ambitions (comma-separated)
            </label>
            <input
              type="text"
              value={ambitionsText}
              onChange={(e) => setAmbitionsText(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80"
            />
          </div>
        </div>

        <div className="border-t border-[#D9CFC0] pt-5 space-y-4">
          <h2 className="font-serif text-xl font-semibold">Companion Preference</h2>
          <div className="flex flex-wrap items-center gap-4">
            {(['girl', 'boy'] as const).map((g) => (
              <button
                type="button"
                key={g}
                onClick={() => {
                  setCompanion(g);
                  if (companionName === 'Aiko' || companionName === 'Ren') {
                    setCompanionName(g === 'girl' ? 'Aiko' : 'Ren');
                  }
                }}
                className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer ${
                  companion === g
                    ? 'border-[#153D36] bg-[#DCE3D7]/45'
                    : 'border-[#D9CFC0]'
                }`}
              >
                <AnimePortrait gender={g} mood="happy" size="sm" />
                <div className="text-left text-xs">
                  <p className="font-semibold capitalize">{g} Companion</p>
                  <p className="text-[#5C615A]">{g === 'girl' ? 'Aiko' : 'Ren'}</p>
                </div>
              </button>
            ))}
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-medium text-[#5C615A] mb-1">
                Companion Name
              </label>
              <input
                type="text"
                value={companionName}
                onChange={(e) => setCompanionName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D9CFC0] bg-white/80 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#D9CFC0] pt-5 space-y-3 text-sm">
          <h2 className="font-serif text-xl font-semibold">Gentle Reminders</h2>
          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={dailyReminders}
              onChange={(e) => setDailyReminders(e.target.checked)}
              className="accent-[#153D36]"
            />
            Daily 2-minute learning nudge
          </label>
          <label className="flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={mentorNudges}
              onChange={(e) => setMentorNudges(e.target.checked)}
              className="accent-[#153D36]"
            />
            Proactive AI Mentor suggestions on dashboard
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#153D36] text-[#F8F6EF] text-sm font-medium hover:bg-[#1F534A] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Preferences
          </button>
        </div>
      </form>

      {/* Voice & Language Settings */}
      <VoiceSettingsPanel />

      {/* Data Management */}
      <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-3xl p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold">Demonstration & Data Management</h2>
        <p className="text-xs text-[#5C615A]">
          All progress is saved locally in your browser’s <code>localStorage</code>. You can load the
          judge demo student or reset everything cleanly.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              loadDemoStudent(true);
              navigate('/app/dashboard');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 rounded-xl border border-[#D9CFC0] bg-[#E9E2D5]/60 hover:bg-[#E9E2D5] cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-[#153D36]" />
            Load Demo Student (Aarav)
          </button>

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2.5 rounded-xl border border-[#C78368]/60 text-[#9E5A40] hover:bg-[#F3E5DE] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset All Local Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  resetAllData();
                  setConfirmReset(false);
                  navigate('/');
                }}
                className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-[#C78368] text-[#F8F6EF] cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="text-xs px-3 py-2 rounded-xl border border-[#D9CFC0] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

