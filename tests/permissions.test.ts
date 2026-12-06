import { describe, expect, it } from 'vitest';
import { can, canEditProfile, type Action } from '@/lib/permissions';
import type { UserRole } from '@/types';

const ALL_ACTIONS: Action[] = [
  'createWorkerProfile',
  'editOwnProfile',
  'addProject',
  'applyToJob',
  'postJob',
  'shortlistWorker',
  'leaveReview',
];

const EXPECTED: Record<UserRole, Record<Action, boolean>> = {
  worker: {
    createWorkerProfile: true,
    editOwnProfile: true,
    addProject: true,
    applyToJob: true,
    postJob: false,
    shortlistWorker: false,
    leaveReview: false,
  },
  customer: {
    createWorkerProfile: false,
    editOwnProfile: false,
    addProject: false,
    applyToJob: false,
    postJob: true,
    shortlistWorker: true,
    leaveReview: true,
  },
};

describe('permissions can(role, action)', () => {
  for (const role of ['worker', 'customer'] as const) {
    for (const action of ALL_ACTIONS) {
      it(`returns ${EXPECTED[role][action]} for (${role}, ${action})`, () => {
        expect(can(role, action)).toBe(EXPECTED[role][action]);
      });
    }
  }

  it('enforces single-profile ownership in canEditProfile', () => {
    expect(canEditProfile('worker', 'KS-0001', 'KS-0001')).toBe(true);
    expect(canEditProfile('worker', 'KS-0001', 'KS-0002')).toBe(false);
    expect(canEditProfile('worker', null, 'KS-0001')).toBe(false);
    expect(canEditProfile('customer', 'KS-0001', 'KS-0001')).toBe(false);
  });
});
