'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useRole } from '@/lib/role-context';

const COMPARE_STORAGE_KEY = 'kaam-setu-compare-v1';
const MAX_COMPARE = 3;

interface CompareContextValue {
  compareIds: string[];
  toggleCompare: (workerId: string, maxMessage: string) => void;
  removeCompare: (workerId: string) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

/**
 * Provides Customer-only worker comparison state (up to 3 worker IDs) persisted in `localStorage`.
 */
export function CompareProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useRole();
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCompareIds(
              parsed
                .filter((x): x is string => typeof x === 'string')
                .slice(0, MAX_COMPARE)
            );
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
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [compareIds, hydrated]);

  const toggleCompare = useCallback(
    (workerId: string, maxMessage: string) => {
      setCompareIds((prev) => {
        if (prev.includes(workerId)) {
          return prev.filter((id) => id !== workerId);
        }
        if (prev.length >= MAX_COMPARE) {
          queueMicrotask(() => showToast(maxMessage));
          return prev;
        }
        return [...prev, workerId];
      });
    },
    [showToast]
  );

  const removeCompare = useCallback((workerId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== workerId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  return (
    <CompareContext.Provider
      value={{ compareIds, toggleCompare, removeCompare, clearCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
}

/**
 * Returns worker comparison state and actions; must be called inside `CompareProvider`.
 */
export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used inside CompareProvider');
  }
  return ctx;
}
