'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import initialWorkers from '@/data/workers.json';
import initialJobs from '@/data/jobs.json';
import initialReviews from '@/data/reviews.json';
import { useRole } from '@/lib/role-context';
import { can, canEditProfile } from '@/lib/permissions';
import { computeKaamScore, type KaamScoreResult } from '@/lib/kaamScore';
import type { Job, Language, Project, Review, Worker } from '@/types';

interface StoreState {
  workers: Worker[];
  jobs: Job[];
  reviews: Review[];
  kaamScores: Record<string, KaamScoreResult>;
  language: Language;
  customerName: string;
  shortlistedWorkerIds: string[];
  hydrated: boolean;
  setLanguage: (lang: Language) => void;
  addWorker: (worker: Omit<Worker, 'id'>) => Worker | null;
  updateWorkerAvailability: (id: string, availability: Worker['availability']) => void;
  updateWorkerBio: (id: string, bio: string) => void;
  addProjectToWorker: (workerId: string, project: Omit<Project, 'id'>) => void;
  addJob: (
    job: Omit<
      Job,
      | 'id'
      | 'applicants'
      | 'acceptedWorkerIds'
      | 'isCustomerCreated'
      | 'createdAt'
      | 'status'
    >
  ) => Job | null;
  applyToJob: (jobId: string, workerId: string) => void;
  acceptApplicant: (jobId: string, workerId: string) => void;
  toggleShortlist: (workerId: string) => void;
  hasHiredWorker: (workerId: string) => boolean;
  addReview: (review: Omit<Review, 'id' | 'date'>) => boolean;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'kaam-setu-state-v2';

const StoreContext = createContext<StoreState | null>(null);

/**
 * Provides seeded workers, jobs, reviews, precomputed KaamScores, and role-enforced mutations.
 */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { role, currentWorkerId, setCurrentWorkerId, resetRoleState } = useRole();

  const [workers, setWorkers] = useState<Worker[]>(initialWorkers as Worker[]);
  const [jobs, setJobs] = useState<Job[]>(initialJobs as Job[]);
  const [reviews, setReviews] = useState<Review[]>(initialReviews as Review[]);
  const [language, setLanguageState] = useState<Language>('en');
  const [shortlistedWorkerIds, setShortlistedWorkerIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.workers) && parsed.workers.length > 0) {
            setWorkers(parsed.workers);
          }
          if (Array.isArray(parsed.jobs)) {
            setJobs(parsed.jobs);
          }
          if (Array.isArray(parsed.reviews)) {
            setReviews(parsed.reviews);
          }
          if (
            parsed.language === 'en' ||
            parsed.language === 'hi' ||
            parsed.language === 'mr'
          ) {
            setLanguageState(parsed.language);
          }
          if (Array.isArray(parsed.shortlistedWorkerIds)) {
            setShortlistedWorkerIds(parsed.shortlistedWorkerIds);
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
        STORAGE_KEY,
        JSON.stringify({
          workers,
          jobs,
          reviews,
          language,
          shortlistedWorkerIds,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [workers, jobs, reviews, language, shortlistedWorkerIds, hydrated]);

  const setLanguage = (nextLang: Language) => setLanguageState(nextLang);

  const addWorker = (input: Omit<Worker, 'id'>): Worker | null => {
    if (!can(role, 'createWorkerProfile') || currentWorkerId) {
      return null;
    }
    const nextNum = workers.length + 1;
    const id = `KS-${String(nextNum).padStart(4, '0')}`;
    const newWorker: Worker = { ...input, id };
    setWorkers((prev) => [newWorker, ...prev]);
    setCurrentWorkerId(id);
    return newWorker;
  };

  const updateWorkerAvailability = (
    id: string,
    availability: Worker['availability']
  ) => {
    if (!canEditProfile(role, currentWorkerId, id)) return;
    setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, availability } : w)));
  };

  const updateWorkerBio = (id: string, bio: string) => {
    if (!canEditProfile(role, currentWorkerId, id)) return;
    setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, bio } : w)));
  };

  const addProjectToWorker = (workerId: string, project: Omit<Project, 'id'>) => {
    if (!can(role, 'addProject') || !canEditProfile(role, currentWorkerId, workerId)) {
      return;
    }
    const id = `PRJ-${Date.now().toString().slice(-4)}`;
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId ? { ...w, projects: [{ ...project, id }, ...w.projects] } : w
      )
    );
  };

  const addJob = (
    input: Omit<
      Job,
      | 'id'
      | 'applicants'
      | 'acceptedWorkerIds'
      | 'isCustomerCreated'
      | 'createdAt'
      | 'status'
    >
  ): Job | null => {
    if (!can(role, 'postJob')) return null;
    const id = `JOB-${200 + jobs.length + 1}`;
    const newJob: Job = {
      ...input,
      id,
      applicants: [],
      acceptedWorkerIds: [],
      isCustomerCreated: true,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Open',
    };
    setJobs((prev) => [newJob, ...prev]);
    return newJob;
  };

  const applyToJob = (jobId: string, workerId: string) => {
    if (!can(role, 'applyToJob') || !currentWorkerId || workerId !== currentWorkerId) {
      return;
    }
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId && !job.applicants.includes(workerId)
          ? { ...job, applicants: [...job.applicants, workerId] }
          : job
      )
    );
  };

  const acceptApplicant = (jobId: string, workerId: string) => {
    if (!can(role, 'postJob')) return;
    setJobs((prev) =>
      prev.map((job) => {
        if (job.id !== jobId) return job;
        const accepted = job.acceptedWorkerIds ?? [];
        if (accepted.includes(workerId)) return job;
        return {
          ...job,
          acceptedWorkerIds: [...accepted, workerId],
          status: 'In Progress',
        };
      })
    );
  };

  const toggleShortlist = (workerId: string) => {
    if (!can(role, 'shortlistWorker')) return;
    setShortlistedWorkerIds((prev) =>
      prev.includes(workerId)
        ? prev.filter((id) => id !== workerId)
        : [...prev, workerId]
    );
  };

  const hasHiredWorker = (workerId: string): boolean => {
    return jobs.some(
      (job) =>
        job.isCustomerCreated === true &&
        (job.acceptedWorkerIds ?? []).includes(workerId)
    );
  };

  const addReview = (input: Omit<Review, 'id' | 'date'>): boolean => {
    if (!can(role, 'leaveReview') || !hasHiredWorker(input.workerId)) {
      return false;
    }
    const newReview: Review = {
      ...input,
      id: `REV-${Date.now().toString().slice(-5)}`,
      date: new Date().toISOString().slice(0, 10),
      confirmed: true,
    };
    setReviews((prev) => [newReview, ...prev]);
    return true;
  };

  const resetDemoData = () => {
    setWorkers(initialWorkers as Worker[]);
    setJobs(initialJobs as Job[]);
    setReviews(initialReviews as Review[]);
    setShortlistedWorkerIds([]);
    resetRoleState();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const kaamScores = useMemo(() => {
    const map: Record<string, KaamScoreResult> = {};
    for (const worker of workers) {
      map[worker.id] = computeKaamScore(worker, reviews);
    }
    return map;
  }, [workers, reviews]);

  return (
    <StoreContext.Provider
      value={{
        workers,
        jobs,
        reviews,
        kaamScores,
        language,
        customerName: 'Meera Nair',
        shortlistedWorkerIds,
        hydrated,
        setLanguage,
        addWorker,
        updateWorkerAvailability,
        updateWorkerBio,
        addProjectToWorker,
        addJob,
        applyToJob,
        acceptApplicant,
        toggleShortlist,
        hasHiredWorker,
        addReview,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

/**
 * Returns application data store and mutation handlers; must be called inside `StoreProvider`.
 */
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
