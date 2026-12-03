import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CareerOSProvider } from '../context/CareerOSContext';
import { CareerNavigatorPage } from './CareerNavigatorPage';

describe('CareerNavigatorPage exploration, saving & comparison', () => {
  beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, geminiConfigured: false, model: 'demo-assistant', mode: 'demo-assistant' }),
    }) as unknown as typeof fetch;
  });

  it('filters pathways by subject, saves a path, and compares two careers side-by-side', () => {
    render(
      <CareerOSProvider>
        <MemoryRouter>
          <CareerNavigatorPage />
        </MemoryRouter>
      </CareerOSProvider>
    );

    // Filter by Biology -> shows Biomedical Sciences & Healthcare Research
    fireEvent.click(screen.getByRole('button', { name: 'Biology' }));
    expect(screen.getAllByText(/biomedical sciences & healthcare research/i).length).toBeGreaterThan(0);

    // Reset filter to All
    fireEvent.click(screen.getByRole('button', { name: 'All' }));

    // Save current pathway
    fireEvent.click(screen.getByRole('button', { name: /save path/i }));
    expect(screen.getByRole('button', { name: /saved \(1\)/i })).toBeInTheDocument();

    // Add first pathway to Compare
    fireEvent.click(screen.getByRole('button', { name: /add to compare/i }));

    // Select Software Engineering & AI Systems and add to Compare
    fireEvent.click(screen.getByRole('button', { name: /software engineering & ai systems/i }));
    fireEvent.click(screen.getByRole('button', { name: /add to compare/i }));

    // Open Compare drawer
    fireEvent.click(screen.getByRole('button', { name: /compare pathways \(2\/3\)/i }));
    expect(screen.getByText(/side-by-side career comparison/i)).toBeInTheDocument();
  });
});

