import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CareerOSProvider, useCareerOS } from './context/CareerOSContext';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { CareerNavigatorPage } from './pages/CareerNavigatorPage';
import { AIMentorPage } from './pages/AIMentorPage';
import { LearningHubPage } from './pages/LearningHubPage';
import { RewardsPage } from './pages/RewardsPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { SettingsPage } from './pages/SettingsPage';

const RequireProfile: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state } = useCareerOS();
  if (!state.profile?.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }
  return <>{children}</>;
};

export function App() {
  return (
    <CareerOSProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route
            path="/app"
            element={
              <RequireProfile>
                <AppLayout />
              </RequireProfile>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="careers" element={<CareerNavigatorPage />} />
            <Route path="mentor" element={<AIMentorPage />} />
            <Route path="learn" element={<LearningHubPage />} />
            <Route path="rewards" element={<RewardsPage />} />
            <Route path="portfolio" element={<PortfolioPage />} />
            <Route path="opportunities" element={<OpportunitiesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <ToastContainer />
    </CareerOSProvider>
  );
}

export default App;

