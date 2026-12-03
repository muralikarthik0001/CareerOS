import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateStreaks,
  createEmptyProfile,
  defaultState,
  getLevelInfo,
  storageService,
} from './storage';

describe('storageService, streaks & XP levels', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('calculates streaks accurately across consecutive local dates and resets when days are missed', () => {
    expect(calculateStreaks([], '2026-12-04')).toEqual({ currentStreak: 0, longestStreak: 0 });

    const active = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];
    expect(calculateStreaks(active, '2026-12-04')).toEqual({ currentStreak: 4, longestStreak: 4 });

    // Missed 2026-12-04 and 2026-12-03 -> current streak is 0, longest remains 2
    const broken = ['2026-12-01', '2026-12-02'];
    expect(calculateStreaks(broken, '2026-12-04')).toEqual({ currentStreak: 0, longestStreak: 2 });
  });

  it('computes XP level thresholds and progress percentages cleanly', () => {
    expect(getLevelInfo(0).level).toBe(1);
    expect(getLevelInfo(150).level).toBe(2);
    expect(getLevelInfo(350).level).toBe(3);
    expect(getLevelInfo(250).progressPercent).toBeGreaterThan(0);
    expect(getLevelInfo(250).progressPercent).toBeLessThanOrEqual(100);
  });

  it('persists and reloads student state via localStorage without losing profile data', () => {
    const profile = createEmptyProfile({
      name: 'Kavya',
      educationalStage: 'intermediate',
      onboardingCompleted: true,
    });
    storageService.saveState({
      ...defaultState,
      profile,
      savedCareerIds: ['data-science-applied-stats'],
    });

    expect(storageService.hasExistingProfile()).toBe(true);
    const loaded = storageService.loadState();
    expect(loaded.profile?.name).toBe('Kavya');
    expect(loaded.savedCareerIds).toContain('data-science-applied-stats');

    storageService.clearState();
    expect(storageService.hasExistingProfile()).toBe(false);
  });
});

