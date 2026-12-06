import { describe, expect, it } from 'vitest';
import { computeKaamScore } from '@/lib/kaamScore';
import type { Review, Worker } from '@/types';

const baseWorker: Worker = {
  id: 'KS-9999',
  name: 'Test Worker',
  trade: 'Mason',
  skills: ['Tiling', 'Plaster', 'Grouting'],
  experienceYears: 0,
  city: 'Pune',
  area: 'Kothrud',
  availability: 'Available',
  verified: false,
  phone: '+91 98000 00000',
  bio: 'Skilled worker',
  photo: '/avatars/ks-0001.svg',
  projects: [
    {
      id: 'PRJ-1',
      title: 'Tile work',
      category: 'Tiling',
      description: 'Clean finish',
      beforeImg: '/portfolio/mason-wall-before.svg',
      afterImg: '/portfolio/mason-wall-after.svg',
      date: '2026-10-01',
    },
  ],
  verifiedJobsCount: 0,
};

describe('computeKaamScore', () => {
  it('returns Rising tier with zero verified jobs and no reviews', () => {
    const res = computeKaamScore(baseWorker, []);
    expect(res.breakdown).toEqual({
      verifiedJobs: 0,
      rating: 0,
      experience: 0,
      completeness: 10,
      idVerified: 0,
    });
    expect(res.total).toBe(10);
    expect(res.tier).toBe('Rising');
  });

  it('caps verifiedJobs at 40 and experience at 15 and total at 100', () => {
    const maxedWorker: Worker = {
      ...baseWorker,
      verifiedJobsCount: 25,
      experienceYears: 30,
      verified: true,
    };
    const reviews: Review[] = [
      {
        id: 'R1',
        workerId: 'KS-9999',
        rating: 5,
        comment: 'Great',
        author: 'A',
        confirmed: true,
      },
    ];
    const res = computeKaamScore(maxedWorker, reviews);
    expect(res.breakdown).toEqual({
      verifiedJobs: 40,
      rating: 25,
      experience: 15,
      completeness: 10,
      idVerified: 10,
    });
    expect(res.total).toBe(100);
    expect(res.tier).toBe('Expert');
  });

  it('ignores unconfirmed reviews and scores Trusted tier at boundary 40-69', () => {
    const midWorker: Worker = {
      ...baseWorker,
      verifiedJobsCount: 5, // 20
      experienceYears: 10, // 10
      verified: true, // 10
      skills: ['Tiling'], // -2 completeness => 8
    };
    const reviews: Review[] = [
      {
        id: 'R1',
        workerId: 'KS-9999',
        rating: 5,
        comment: 'Unconfirmed',
        author: 'A',
        confirmed: false,
      },
    ];
    const res = computeKaamScore(midWorker, reviews);
    expect(res.breakdown.rating).toBe(0);
    expect(res.breakdown.completeness).toBe(8);
    expect(res.total).toBe(48);
    expect(res.tier).toBe('Trusted');
  });

  it('handles tier boundaries 39 (Rising), 40 (Trusted), 69 (Trusted), 70 (Expert)', () => {
    const rising39 = computeKaamScore(
      { ...baseWorker, verifiedJobsCount: 7, experienceYears: 1, verified: false }, // 28 + 1 + 10 = 39
      []
    );
    expect(rising39.total).toBe(39);
    expect(rising39.tier).toBe('Rising');

    const trusted40 = computeKaamScore(
      { ...baseWorker, verifiedJobsCount: 7, experienceYears: 2, verified: false }, // 28 + 2 + 10 = 40
      []
    );
    expect(trusted40.total).toBe(40);
    expect(trusted40.tier).toBe('Trusted');

    const trusted69 = computeKaamScore(
      { ...baseWorker, verifiedJobsCount: 10, experienceYears: 9, verified: true }, // 40 + 9 + 10 + 10 = 69
      []
    );
    expect(trusted69.total).toBe(69);
    expect(trusted69.tier).toBe('Trusted');

    const expert70 = computeKaamScore(
      { ...baseWorker, verifiedJobsCount: 10, experienceYears: 10, verified: true }, // 40 + 10 + 10 + 10 = 70
      []
    );
    expect(expert70.total).toBe(70);
    expect(expert70.tier).toBe('Expert');
  });
});
