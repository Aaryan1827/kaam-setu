'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { UserRole } from '@/types';

const ROLE_STORAGE_KEY = 'kaam-setu-role-v1';

interface ToastState {
  id: number;
  message: string;
}

interface RoleContextValue {
  role: UserRole;
  roleChosen: boolean;
  currentWorkerId: string | null;
  hydrated: boolean;
  toast: ToastState | null;
  chooseRole: (role: UserRole) => void;
  setRole: (role: UserRole) => void;
  setCurrentWorkerId: (id: string | null) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  resetRoleState: () => void;
}

/** React context holding active demo role, single owned worker ID, and global toast state. */
export const RoleContext = createContext<RoleContextValue | null>(null);

/**
 * Provides role state (`worker` / `customer`) persisted in `localStorage` and toast notifications.
 */
export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>('customer');
  const [roleChosen, setRoleChosen] = useState(false);
  const [currentWorkerId, setCurrentWorkerIdState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.role === 'customer' || parsed.role === 'worker') {
            setRoleState(parsed.role);
          }
          if (typeof parsed.roleChosen === 'boolean') {
            setRoleChosen(parsed.roleChosen);
          }
          if (typeof parsed.currentWorkerId === 'string' && parsed.currentWorkerId) {
            setCurrentWorkerIdState(parsed.currentWorkerId);
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        ROLE_STORAGE_KEY,
        JSON.stringify({
          role,
          roleChosen,
          currentWorkerId,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [role, roleChosen, currentWorkerId, hydrated]);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3500);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const chooseRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
    setRoleChosen(true);
  }, []);

  const setRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
    setRoleChosen(true);
  }, []);

  const setCurrentWorkerId = useCallback((id: string | null) => {
    setCurrentWorkerIdState(id);
  }, []);

  const resetRoleState = useCallback(() => {
    setRoleState('customer');
    setRoleChosen(false);
    setCurrentWorkerIdState(null);
    try {
      window.localStorage.removeItem(ROLE_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <RoleContext.Provider
      value={{
        role,
        roleChosen,
        currentWorkerId,
        hydrated,
        toast,
        chooseRole,
        setRole,
        setCurrentWorkerId,
        showToast,
        clearToast,
        resetRoleState,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

/**
 * Returns active role context helpers; must be called inside `RoleProvider`.
 */
export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error('useRole must be used inside RoleProvider');
  }
  return ctx;
}
