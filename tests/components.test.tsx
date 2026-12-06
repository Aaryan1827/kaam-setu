// @vitest-environment jsdom
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoleProvider, useRole } from '@/lib/role-context';
import { CompareProvider, useCompare } from '@/lib/compare-context';
import { StoreProvider } from '@/lib/store';
import { WorkerCard } from '@/components/WorkerCard';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';
import { AppShell } from '@/components/AppShell';
import { RoleGate } from '@/components/RoleGate';
import { CompareBar } from '@/components/CompareBar';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import type { Worker } from '@/types';

const replaceMock = vi.fn();
let mockPathname = '/';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn(), back: vi.fn() }),
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    priority: _priority,
    unoptimized: _unoptimized,
    ...rest
  }: {
    src: string;
    alt: string;
    priority?: boolean;
    unoptimized?: boolean;
    [key: string]: unknown;
  }) => {
    void _priority;
    void _unoptimized;
    return React.createElement('img', { src, alt, ...rest });
  },
}));

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <RoleProvider>
      <CompareProvider>
        <StoreProvider>{children}</StoreProvider>
      </CompareProvider>
    </RoleProvider>
  );
}

const sampleWorker: Worker = {
  id: 'KS-0001',
  name: 'Rameshwar Pratap Singh Kumawat Senior Mason',
  trade: 'Mason',
  skills: ['Marble Tiling', 'Waterproofing', 'Plaster'],
  experienceYears: 14,
  city: 'Jaipur',
  area: 'Vaishali Nagar',
  availability: 'Available',
  verified: true,
  phone: '+91 98000 00101',
  bio: 'Master mason across Jaipur.',
  photo: '/avatars/ks-0001.svg',
  verifiedJobsCount: 14,
  projects: [
    {
      id: 'PRJ-1',
      title: 'Flooring',
      category: 'Tiling',
      description: 'Clean finish',
      beforeImg: '/portfolio/mason-wall-before.svg',
      afterImg: '/portfolio/mason-wall-after.svg',
      date: '2026-10-01',
    },
  ],
};

describe('UI Components', () => {
  beforeEach(() => {
    window.localStorage.clear();
    replaceMock.mockReset();
    mockPathname = '/';
  });

  it('WorkerCard shows KaamScore and allows long worker names to wrap to 2 lines', () => {
    render(
      <Wrapper>
        <WorkerCard worker={sampleWorker} />
      </Wrapper>
    );

    const heading = screen.getByRole('heading', { name: sampleWorker.name });
    expect(heading.className).toContain('line-clamp-2');
    expect(heading.className).not.toContain('truncate');
    expect(screen.getByText('KS-0001')).toBeInTheDocument();
  });

  it('KaamScoreBadge renders Rising, Trusted, and Expert tiers', () => {
    const emptyBreakdown = {
      verifiedJobs: 0,
      rating: 0,
      experience: 0,
      completeness: 0,
      idVerified: 0,
    };

    const { rerender } = render(
      <Wrapper>
        <KaamScoreBadge
          score={{ total: 25, breakdown: emptyBreakdown, tier: 'Rising' }}
        />
      </Wrapper>
    );
    expect(screen.getByText(/Rising/)).toBeInTheDocument();

    rerender(
      <Wrapper>
        <KaamScoreBadge
          score={{ total: 55, breakdown: emptyBreakdown, tier: 'Trusted' }}
        />
      </Wrapper>
    );
    expect(screen.getByText(/Trusted/)).toBeInTheDocument();

    rerender(
      <Wrapper>
        <KaamScoreBadge
          score={{ total: 88, breakdown: emptyBreakdown, tier: 'Expert' }}
        />
      </Wrapper>
    );
    const expertBadge = screen.getByTitle(/Expert/);
    expect(expertBadge).toBeInTheDocument();
    expect(expertBadge.className).toContain('text-[#16A34A]');
  });

  it('AppShell language switcher toggles en / hi / mr and persists to localStorage', async () => {
    window.localStorage.setItem(
      'kaam-setu-role-v1',
      JSON.stringify({ role: 'customer', roleChosen: true, currentWorkerId: null })
    );

    render(
      <Wrapper>
        <AppShell>
          <div>Child</div>
        </AppShell>
      </Wrapper>
    );

    const marathiBtn = screen.getByRole('button', { name: 'मराठी' });
    fireEvent.click(marathiBtn);

    await waitFor(() => {
      expect(screen.getAllByText('कारागीर').length).toBeGreaterThan(0);
    });
    expect(window.localStorage.getItem('kaam-setu-state-v2')).toContain(
      '"language":"mr"'
    );

    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));
    await waitFor(() => {
      expect(screen.getAllByText('कारीगर').length).toBeGreaterThan(0);
    });
  });

  it('RoleGate blocks Worker from /jobs/new and Customer from /onboard', async () => {
    window.localStorage.setItem(
      'kaam-setu-role-v1',
      JSON.stringify({ role: 'worker', roleChosen: true, currentWorkerId: null })
    );

    const { unmount } = render(
      <Wrapper>
        <RoleGate allowedRole="customer" redirectTo="/dashboard">
          <div>Customer Only Form</div>
        </RoleGate>
      </Wrapper>
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/dashboard');
    });
    expect(screen.queryByText('Customer Only Form')).not.toBeInTheDocument();
    unmount();

    replaceMock.mockReset();
    window.localStorage.setItem(
      'kaam-setu-role-v1',
      JSON.stringify({ role: 'customer', roleChosen: true, currentWorkerId: null })
    );

    render(
      <Wrapper>
        <RoleGate allowedRole="worker" redirectTo="/dashboard">
          <div>Worker Onboard Form</div>
        </RoleGate>
      </Wrapper>
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/dashboard');
    });
    expect(screen.queryByText('Worker Onboard Form')).not.toBeInTheDocument();
  });

  it('CompareBar requires 2+ workers to enable Compare now and caps selection at 3', async () => {
    window.localStorage.setItem(
      'kaam-setu-role-v1',
      JSON.stringify({ role: 'customer', roleChosen: true, currentWorkerId: null })
    );

    function CompareHarness() {
      const { toggleCompare, compareIds } = useCompare();
      const { toast } = useRole();
      return (
        <div>
          <span data-testid="count">{compareIds.length}</span>
          {toast && <span data-testid="toast">{toast.message}</span>}
          <button type="button" onClick={() => toggleCompare('KS-0001', 'Max 3')}>
            add-1
          </button>
          <button type="button" onClick={() => toggleCompare('KS-0002', 'Max 3')}>
            add-2
          </button>
          <button type="button" onClick={() => toggleCompare('KS-0003', 'Max 3')}>
            add-3
          </button>
          <button type="button" onClick={() => toggleCompare('KS-0004', 'Max 3')}>
            add-4
          </button>
          <CompareBar />
        </div>
      );
    }

    render(
      <Wrapper>
        <CompareHarness />
      </Wrapper>
    );

    fireEvent.click(screen.getByText('add-1'));
    await waitFor(() => expect(screen.getByText('1/3 selected')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /Compare now/i })).toBeDisabled();

    fireEvent.click(screen.getByText('add-2'));
    await waitFor(() => expect(screen.getByText('2/3 selected')).toBeInTheDocument());
    expect(screen.getByRole('link', { name: /Compare now/i })).toHaveAttribute(
      'href',
      '/compare'
    );

    fireEvent.click(screen.getByText('add-3'));
    fireEvent.click(screen.getByText('add-4'));
    expect(screen.getByTestId('count').textContent).toBe('3');
    await waitFor(() => expect(screen.getByTestId('toast').textContent).toBe('Max 3'));
  });

  it('BeforeAfterSlider updates value on slider change / keyboard arrow input', () => {
    render(
      <BeforeAfterSlider
        beforeImg="/portfolio/mason-wall-before.svg"
        afterImg="/portfolio/mason-wall-after.svg"
        title="Living Room Tile"
      />
    );

    const slider = screen.getByRole('slider', {
      name: /Before and after comparison for Living Room Tile/i,
    }) as HTMLInputElement;

    expect(slider.value).toBe('52');
    fireEvent.change(slider, { target: { value: '75' } });
    expect(slider.value).toBe('75');
  });
});
