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
  customer: new Set<Action>(['postJob', 'shortlistWorker', 'leaveReview']),
};

/**
 * Checks whether a given role is permitted to perform an application action.
 *
 * @param role Active user role (`worker` or `customer`).
 * @param action Target action identifier.
 * @returns `true` if allowed for `role`.
 */
export function can(role: UserRole, action: Action): boolean {
  return ROLE_PERMISSIONS[role]?.has(action) ?? false;
}

/**
 * Verifies single-profile ownership before allowing profile edits.
 *
 * @param role Active user role.
 * @param currentWorkerId Currently owned worker ID (or `null` if none).
 * @param targetWorkerId Profile ID being edited.
 * @returns `true` only for workers editing their own `currentWorkerId`.
 */
export function canEditProfile(
  role: UserRole,
  currentWorkerId: string | null,
  targetWorkerId: string
): boolean {
  if (!can(role, 'editOwnProfile')) return false;
  if (!currentWorkerId) return false;
  return currentWorkerId.toLowerCase() === targetWorkerId.toLowerCase();
}
