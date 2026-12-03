import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  Compass,
  Flame,
  Gift,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { PersistentCompanionDock } from '../components/PersistentCompanionDock';
import { useCareerOS } from '../context/CareerOSContext';
import { getLevelInfo } from '../services/storage';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/careers', label: 'Career Navigator', icon: Compass },
  { to: '/app/mentor', label: 'AI Mentor', icon: MessageSquare },
  { to: '/app/learn', label: 'Learning Hub', icon: BookOpen },
  { to: '/app/rewards', label: 'Rewards', icon: Gift },
  { to: '/app/portfolio', label: 'Portfolio', icon: Briefcase },
  { to: '/app/opportunities', label: 'Opportunities', icon: Search },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { state, updateProfile, mentorHealth, triggerCompanionEvent } = useCareerOS();
  const navigate = useNavigate();

  const profile = state.profile;
  const levelInfo = getLevelInfo(state.gamification.xp);

  const toggleExamMode = () => {
    if (!profile) return;
    const nextExam = !profile.examMode;
    updateProfile({ examMode: nextExam });
    triggerCompanionEvent('EXAM_MODE_TOGGLED', nextExam ? 'on' : 'off');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[#D9CFC0] flex items-center justify-between">
        <button onClick={() => navigate('/')} className="cursor-pointer">
          <Logo />
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-[#5C615A] hover:text-[#252824]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#153D36] text-[#F8F6EF] shadow-sm'
                  : 'text-[#5C615A] hover:bg-[#E9E2D5]/70 hover:text-[#252824]'
              }`
            }
          >
            <item.icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Status Card */}
      <div className="p-4 m-3 rounded-2xl bg-[#E9E2D5]/65 border border-[#D9CFC0] space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#252824]">Level {levelInfo.level}</span>
          <span className="text-[#153D36] font-semibold">{state.gamification.xp} XP</span>
        </div>
        <div className="h-1.5 bg-[#D9CFC0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#153D36] rounded-full transition-all"
            style={{ width: `${levelInfo.progressPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#5C615A]">
          <span>{levelInfo.title}</span>
          <span className="inline-flex items-center gap-1 text-[#C78368] font-medium">
            <Flame className="w-3 h-3" /> {state.gamification.currentStreak}d
          </span>
        </div>
        <div className="pt-2 border-t border-[#D9CFC0]/80 flex items-center justify-between text-[11px]">
          <span className="text-[#5C615A]">AI Mode:</span>
          <span
            className={`px-2 py-0.5 rounded-full font-medium ${
              mentorHealth.mode === 'live-gemini'
                ? 'bg-[#DCE3D7] text-[#153D36]'
                : 'bg-[#F3E5DE] text-[#9E5A40]'
            }`}
          >
            {mentorHealth.mode === 'live-gemini' ? 'Live Gemini' : 'Demo Assistant'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F6EF] text-[#252824] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#D9CFC0] bg-[#F8F6EF] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#252824]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#F8F6EF] h-full border-r border-[#D9CFC0] z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#F8F6EF]/90 backdrop-blur-md border-b border-[#D9CFC0] px-4 sm:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#D9CFC0] text-[#252824]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-[#252824] truncate">
                  {profile?.name || 'Student Workspace'}
                </p>
                {profile?.isDemoProfile && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F3E5DE] text-[#9E5A40] font-medium shrink-0">
                    Demo Student
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C615A] truncate">
                {profile?.currentClassOrYear || profile?.educationalStage} · {profile?.country}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleExamMode}
              className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                profile?.examMode
                  ? 'bg-[#153D36] text-[#F8F6EF] border-[#153D36]'
                  : 'bg-[#E9E2D5]/60 text-[#252824] border-[#D9CFC0] hover:bg-[#E9E2D5]'
              }`}
              title="Toggle calm exam preparation mode"
            >
              {profile?.examMode ? 'Exam Mode: ON' : 'Exam Mode'}
            </button>
            <button
              onClick={() => navigate('/app/mentor')}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-[#C78368] text-[#F8F6EF] hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Mentor</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
        <PersistentCompanionDock />
      </div>
    </div>
  );
};

