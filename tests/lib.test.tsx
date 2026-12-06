// @vitest-environment jsdom
import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { maskPhone } from '@/lib/format';
import { t, tCopy } from '@/data/i18n';
import { filterWorkers } from '@/lib/workersFilter';
import { RoleProvider, useRole } from '@/lib/role-context';
import { CompareProvider, useCompare } from '@/lib/compare-context';
import { StoreProvider, useStore } from '@/lib/store';
import workersData from '@/data/workers.json';
import type { Worker } from '@/types';

const seededWorkers = workersData as Worker[];

function AllProviders({ children }: { children: React.ReactNode }) {
  return (
    <RoleProvider>
      <CompareProvider>
        <StoreProvider>{children}</StoreProvider>
      </CompareProvider>
    </RoleProvider>
  );
}

describe('lib/format maskPhone', () => {
  it('masks Indian +91 numbers while keeping prefix and last 3 digits', () => {
    expect(maskPhone('+91 98000 00101')).toBe('+91 98••• ••101');
  });

  it('masks 10-digit numbers and short fallback strings', () => {
    expect(maskPhone('9876543210')).toBe('98••• ••210');
    expect(maskPhone('123')).toBe('•••••');
  });
});

describe('data/i18n lookup and missing-key fallback', () => {
  it('returns translations in en, hi, and mr and falls back to key path when missing', () => {
    expect(tCopy('en').nav.workers).toBe('Workers');
    expect(tCopy('hi').nav.workers).toBe('कारीगर');
    expect(tCopy('mr').nav.workers).toBe('कारागीर');
    expect(t('mr', 'kaamScore.tiers.Expert')).toBe('तज्ज्ञ');
    expect(t('en', 'nonexistent.nested.key')).toBe('nonexistent.nested.key');
  });
});

describe('lib/workersFilter', () => {
  it('filters by trade, city, verifiedOnly, availableOnly, and search query', () => {
    const masonsInJaipur = filterWorkers(seededWorkers, {
      trade: 'Mason',
      city: 'Jaipur',
      verifiedOnly: true,
      availableOnly: true,
    });
    expect(masonsInJaipur.length).toBeGreaterThan(0);
    expect(
      masonsInJaipur.every((w) => w.trade === 'Mason' && w.city === 'Jaipur')
    ).toBe(true);

    const bySkill = filterWorkers(seededWorkers, { query: 'MCB' });
    expect(bySkill.some((w) => w.id === 'KS-0002')).toBe(true);

    const byId = filterWorkers(seededWorkers, { query: 'ks-0006' });
    expect(byId.map((w) => w.id)).toEqual(['KS-0006']);
  });
});

describe('RoleProvider, CompareProvider, and StoreProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists chosen role and limits compare selection to 3 workers', async () => {
    const { result } = renderHook(() => ({ role: useRole(), compare: useCompare() }), {
      wrapper: AllProviders,
    });

    await waitFor(() => expect(result.current.role.hydrated).toBe(true));

    act(() => {
      result.current.role.chooseRole('customer');
      result.current.compare.toggleCompare('KS-0001', 'Max 3');
      result.current.compare.toggleCompare('KS-0002', 'Max 3');
      result.current.compare.toggleCompare('KS-0003', 'Max 3');
      result.current.compare.toggleCompare('KS-0004', 'Max 3');
    });

    expect(result.current.compare.compareIds).toEqual([
      'KS-0001',
      'KS-0002',
      'KS-0003',
    ]);
    await waitFor(() => expect(result.current.role.toast?.message).toBe('Max 3'));

    act(() => {
      result.current.compare.removeCompare('KS-0002');
    });
    expect(result.current.compare.compareIds).toEqual(['KS-0001', 'KS-0003']);

    act(() => {
      result.current.compare.clearCompare();
    });
    expect(result.current.compare.compareIds).toEqual([]);
  });

  it('enforces single worker profile, hiring flow, and hire-gated reviews in StoreProvider', async () => {
    const { result } = renderHook(() => ({ role: useRole(), store: useStore() }), {
      wrapper: AllProviders,
    });

    await waitFor(() => expect(result.current.store.hydrated).toBe(true));

    // Customer posts a job
    act(() => {
      result.current.role.chooseRole('customer');
    });
    let postedJobId = '';
    act(() => {
      const job = result.current.store.addJob({
        title: 'Fix MCB board',
        trade: 'Electrician',
        city: 'Pune',
        budget: '₹3,000',
        duration: '1 day',
        description: 'Replace old fuse box',
        postedBy: 'Meera Nair',
      });
      postedJobId = job?.id ?? '';
    });
    expect(postedJobId).toBeTruthy();

    // Worker creates 1 profile (2nd attempt returns null)
    act(() => {
      result.current.role.setRole('worker');
    });
    let createdWorkerId = '';
    act(() => {
      const w1 = result.current.store.addWorker({
        name: 'Kiran Shinde',
        trade: 'Electrician',
        skills: ['MCB Panels'],
        experienceYears: 4,
        city: 'Pune',
        area: 'Baner',
        availability: 'Available',
        verified: false,
        phone: '+91 98000 00999',
        bio: 'Electrician in Pune',
        photo: '/avatars/ks-0001.svg',
        verifiedJobsCount: 0,
        projects: [],
      });
      createdWorkerId = w1?.id ?? '';
    });
    expect(createdWorkerId).toMatch(/^KS-/);

    act(() => {
      const w2 = result.current.store.addWorker({
        name: 'Second Profile',
        trade: 'Mason',
        skills: ['Tiling'],
        experienceYears: 2,
        city: 'Pune',
        area: 'Baner',
        availability: 'Available',
        verified: false,
        phone: '+91 98000 00998',
        bio: 'Mason',
        photo: '/avatars/ks-0002.svg',
        projects: [],
      });
      expect(w2).toBeNull();
    });

    // Worker applies to job
    act(() => {
      result.current.store.applyToJob(postedJobId, createdWorkerId);
    });

    // Customer cannot review before hiring, then hires and reviews
    act(() => {
      result.current.role.setRole('customer');
    });
    expect(result.current.store.hasHiredWorker(createdWorkerId)).toBe(false);
    act(() => {
      const blocked = result.current.store.addReview({
        workerId: createdWorkerId,
        rating: 5,
        comment: 'Early review',
        author: 'Meera',
      });
      expect(blocked).toBe(false);
    });

    act(() => {
      result.current.store.acceptApplicant(postedJobId, createdWorkerId);
    });
    expect(result.current.store.hasHiredWorker(createdWorkerId)).toBe(true);

    act(() => {
      const allowed = result.current.store.addReview({
        workerId: createdWorkerId,
        rating: 5,
        comment: 'Great work!',
        author: 'Meera',
      });
      expect(allowed).toBe(true);
    });
    expect(result.current.store.kaamScores[createdWorkerId]).toBeDefined();
  });
});
