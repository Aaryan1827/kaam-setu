import type { UserRole } from '@/types';

export type Action =
  | 'createWorkerProfile'
  | 'editOwnProfile'
  | 'addProject'
  | 'applyToJob'
  | 'postJob'
  | 'shortlistWorker'
  | 'leaveReview';

const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<Action>> = {
  worker: new Set<Action>([
    'createWorkerProfile',
    'editOwnProfile',
    'addProject',
    'applyToJob',
  ]),
  customer: new Set<Action>([
    'postJob',
    'shortlistWorker',
    'leaveReview',
  ]),
};

export function can(role: UserRole, action: Action): boolean {
  return ROLE_PERMISSIONS[role]?.has(action) ?? false;
}

export function canEditProfile(
  role: UserRole,
  currentWorkerId: string | null,
  targetWorkerId: string
): boolean {
  if (!can(role, 'editOwnProfile')) return false;
  if (!currentWorkerId) return false;
  return currentWorkerId.toLowerCase() === targetWorkerId.toLowerCase();
}
