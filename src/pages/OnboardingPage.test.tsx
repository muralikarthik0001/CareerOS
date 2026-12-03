import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CareerOSProvider } from '../context/CareerOSContext';
import { OnboardingPage } from './OnboardingPage';
import { storageService } from '../services/storage';

describe('OnboardingPage flow & validation', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, geminiConfigured: false, model: 'demo-assistant', mode: 'demo-assistant' }),
    }) as unknown as typeof fetch;
  });

  it('validates required name, adapts stage options, and persists completed profile', () => {
    render(
      <CareerOSProvider>
        <MemoryRouter>
          <OnboardingPage />
        </MemoryRouter>
      </CareerOSProvider>
    );

    // Step 1: Try continuing without name -> shows validation error
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    expect(screen.getByText(/please enter your name/i)).toBeInTheDocument();

    // Enter name & proceed to Step 2
    fireEvent.change(screen.getByPlaceholderText(/ananya rao/i), { target: { value: 'Rohan Das' } });
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    // Step 2: Select School Student and verify Class 8-10 options appear
    fireEvent.click(screen.getByText(/school student/i));
    expect(screen.getByRole('button', { name: 'Class 9' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Class 9' }));
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    // Step 3: Select Mathematics & proceed to Step 4
    fireEvent.click(screen.getByRole('button', { name: 'Mathematics' }));
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    // Step 4: Choose Boy Companion (Ren) and finish
    fireEvent.click(screen.getByText(/boy companion/i));
    fireEvent.click(screen.getByRole('button', { name: /enter careeros/i }));

    const saved = storageService.loadState();
    expect(saved.profile?.name).toBe('Rohan Das');
    expect(saved.profile?.educationalStage).toBe('school');
    expect(saved.profile?.currentClassOrYear).toBe('Class 9');
    expect(saved.profile?.companion).toBe('boy');
    expect(saved.profile?.onboardingCompleted).toBe(true);
  });
});

