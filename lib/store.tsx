'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import initialWorkers from '@/data/workers.json';
import initialJobs from '@/data/jobs.json';
import initialReviews from '@/data/reviews.json';
import type { Job, Language, Project, Review, UserRole, Worker } from '@/types';

interface StoreState {
  workers: Worker[];
  jobs: Job[];
  reviews: Review[];
  role: UserRole;
  language: Language;
  activeWorkerId: string;
  customerName: string;
  hydrated: boolean;
  setRole: (role: UserRole) => void;
  setLanguage: (lang: Language) => void;
  setActiveWorkerId: (id: string) => void;
  addWorker: (worker: Omit<Worker, 'id'>) => Worker;
  updateWorkerAvailability: (id: string, availability: Worker['availability']) => void;
  addProjectToWorker: (workerId: string, project: Omit<Project, 'id'>) => void;
  addJob: (job: Omit<Job, 'id' | 'applicants' | 'createdAt' | 'status'>) => Job;
  applyToJob: (jobId: string, workerId: string) => void;
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'kaam-setu-state-v1';

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [workers, setWorkers] = useState<Worker[]>(initialWorkers as Worker[]);
  const [jobs, setJobs] = useState<Job[]>(initialJobs as Job[]);
  const [reviews, setReviews] = useState<Review[]>(initialReviews as Review[]);
  const [role, setRoleState] = useState<UserRole>('customer');
  const [language, setLanguageState] = useState<Language>('en');
  const [activeWorkerId, setActiveWorkerIdState] = useState<string>('KS-0001');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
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
        if (parsed.role === 'customer' || parsed.role === 'worker') {
          setRoleState(parsed.role);
        }
        if (
          parsed.language === 'en' ||
          parsed.language === 'hi' ||
          parsed.language === 'mr'
        ) {
          setLanguageState(parsed.language);
        }
        if (typeof parsed.activeWorkerId === 'string' && parsed.activeWorkerId) {
          setActiveWorkerIdState(parsed.activeWorkerId);
        }
      }
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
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
          role,
          language,
          activeWorkerId,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [workers, jobs, reviews, role, language, activeWorkerId, hydrated]);

  const setRole = (nextRole: UserRole) => setRoleState(nextRole);
  const setLanguage = (nextLang: Language) => setLanguageState(nextLang);
  const setActiveWorkerId = (id: string) => setActiveWorkerIdState(id);

  const addWorker = (input: Omit<Worker, 'id'>): Worker => {
    const nextNum = workers.length + 1;
    const id = `KS-${String(nextNum).padStart(4, '0')}`;
    const newWorker: Worker = { ...input, id };
    setWorkers((prev) => [newWorker, ...prev]);
    setActiveWorkerIdState(id);
    setRoleState('worker');
    return newWorker;
  };

  const updateWorkerAvailability = (id: string, availability: Worker['availability']) => {
    setWorkers((prev) =>
      prev.map((w) => (w.id === id ? { ...w, availability } : w))
    );
  };

  const addProjectToWorker = (workerId: string, project: Omit<Project, 'id'>) => {
    const id = `PRJ-${Date.now().toString().slice(-4)}`;
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId
          ? { ...w, projects: [{ ...project, id }, ...w.projects] }
          : w
      )
    );
  };

  const addJob = (input: Omit<Job, 'id' | 'applicants' | 'createdAt' | 'status'>): Job => {
    const id = `JOB-${200 + jobs.length + 1}`;
    const newJob: Job = {
      ...input,
      id,
      applicants: [],
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Open',
    };
    setJobs((prev) => [newJob, ...prev]);
    return newJob;
  };

  const applyToJob = (jobId: string, workerId: string) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId && !job.applicants.includes(workerId)
          ? { ...job, applicants: [...job.applicants, workerId] }
          : job
      )
    );
  };

  const addReview = (input: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...input,
      id: `REV-${Date.now().toString().slice(-5)}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const resetDemoData = () => {
    setWorkers(initialWorkers as Worker[]);
    setJobs(initialJobs as Job[]);
    setReviews(initialReviews as Review[]);
    setRoleState('customer');
    setActiveWorkerIdState('KS-0001');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <StoreContext.Provider
      value={{
        workers,
        jobs,
        reviews,
        role,
        language,
        activeWorkerId,
        customerName: 'Meera Nair',
        hydrated,
        setRole,
        setLanguage,
        setActiveWorkerId,
        addWorker,
        updateWorkerAvailability,
        addProjectToWorker,
        addJob,
        applyToJob,
        addReview,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
