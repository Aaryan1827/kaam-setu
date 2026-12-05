'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  FolderPlus,
  IdCard,
  Plus,
  RotateCcw,
  UserCheck,
  Users,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { getTradeMeta } from '@/data/trades';
import type { Availability } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { WorkerIdCard } from '@/components/WorkerIdCard';
import { WorkerCard } from '@/components/WorkerCard';
import { WorkerIdBadge } from '@/components/ui/Badges';

export default function DashboardPage() {
  const {
    role,
    setRole,
    workers,
    jobs,
    activeWorkerId,
    setActiveWorkerId,
    updateWorkerAvailability,
    addProjectToWorker,
    applyToJob,
    resetDemoData,
  } = useStore();

  const activeWorker =
    workers.find((w) => w.id === activeWorkerId) ?? workers[0];

  const [projectTitle, setProjectTitle] = useState('');
  const [projectCategory, setProjectCategory] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectAdded, setProjectAdded] = useState(false);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker || !projectTitle.trim()) return;
    const tradeMeta = getTradeMeta(activeWorker.trade);
    addProjectToWorker(activeWorker.id, {
      title: projectTitle.trim(),
      category: projectCategory.trim() || `${activeWorker.trade} Project`,
      description:
        projectDesc.trim() ||
        'Completed clean residential installation with customer sign-off.',
      beforeImg: tradeMeta.defaultPortfolio.beforeImg,
      afterImg: tradeMeta.defaultPortfolio.afterImg,
      date: new Date().toISOString().slice(0, 10),
    });
    setProjectTitle('');
    setProjectCategory('');
    setProjectDesc('');
    setProjectAdded(true);
    setTimeout(() => setProjectAdded(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={role === 'worker' ? 'Worker Dashboard' : 'Customer Dashboard'}
        subtitle="Role-based demo workspace backed by local browser storage"
        backHref="/"
        rightAction={
          <PillButton
            onClick={resetDemoData}
            title="Reset demo state"
            className="px-3 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </PillButton>
        }
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Role Switcher Banner */}
        <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Active Role: {role === 'worker' ? 'Worker' : 'Customer'}
              </h2>
              <p className="text-xs text-slate-500">
                Switch perspectives anytime to test Worker ID tools or Customer hiring
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Chip
              selected={role === 'customer'}
              onClick={() => setRole('customer')}
            >
              Customer View
            </Chip>
            <Chip
              selected={role === 'worker'}
              onClick={() => setRole('worker')}
            >
              Worker View
            </Chip>
          </div>
        </Card>

        {role === 'worker' && activeWorker ? (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Select active worker + Printable QR ID */}
            <div className="space-y-4 lg:col-span-5">
              <Card className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="active-worker-select"
                    className="text-sm font-bold text-slate-900"
                  >
                    Signed in as Worker
                  </label>
                  <Link
                    href="/onboard"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <IdCard className="h-3.5 w-3.5" />
                    New ID
                  </Link>
                </div>
                <select
                  id="active-worker-select"
                  value={activeWorker.id}
                  onChange={(e) => setActiveWorkerId(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium outline-none focus:border-blue-500"
                >
                  {workers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.id} — {w.name} ({w.trade}, {w.city})
                    </option>
                  ))}
                </select>

                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">
                    Availability Status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(['Available', 'Available Soon', 'Busy'] as Availability[]).map(
                      (status) => (
                        <Chip
                          key={status}
                          selected={activeWorker.availability === status}
                          onClick={() =>
                            updateWorkerAvailability(activeWorker.id, status)
                          }
                        >
                          {status}
                        </Chip>
                      )
                    )}
                  </div>
                </div>
              </Card>

              <WorkerIdCard worker={activeWorker} />
            </div>

            {/* Right: Add Portfolio Project + Matching Open Jobs */}
            <div className="space-y-6 lg:col-span-7">
              <Card className="p-6">
                <div className="flex items-center gap-2">
                  <FolderPlus className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-bold text-slate-900">
                    Add Proof-of-Work Project
                  </h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Adds a new before/after showcase to your public profile ({activeWorker.id})
                </p>

                <form onSubmit={handleAddProject} className="mt-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="Project title (e.g. Kitchen Tiling)"
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                    />
                    <input
                      value={projectCategory}
                      onChange={(e) => setProjectCategory(e.target.value)}
                      placeholder="Category (e.g. Flooring)"
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={projectDesc}
                    onChange={(e) => setProjectDesc(e.target.value)}
                    placeholder="What problem did you fix and what tools/materials were used?"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                  <PrimaryButton type="submit">
                    {projectAdded ? 'Added to Portfolio!' : 'Add Project to Portfolio'}
                  </PrimaryButton>
                </form>
              </Card>

              <Card className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">
                    Recommended Jobs for {activeWorker.trade}
                  </h3>
                  <Link
                    href="/jobs"
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    All jobs
                  </Link>
                </div>

                <div className="space-y-3">
                  {jobs
                    .filter(
                      (j) =>
                        j.trade === activeWorker.trade ||
                        j.city === activeWorker.city
                    )
                    .slice(0, 4)
                    .map((job) => {
                      const applied = job.applicants.includes(activeWorker.id);
                      return (
                        <div
                          key={job.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {job.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {job.city} · {job.budget} · {job.duration}
                            </p>
                          </div>
                          {applied ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#16A34A]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Applied
                            </span>
                          ) : (
                            <PillButton
                              variant="primary"
                              onClick={() => applyToJob(job.id, activeWorker.id)}
                            >
                              Apply Now
                            </PillButton>
                          )}
                        </div>
                      );
                    })}
                </div>
              </Card>
            </div>
          </div>
        ) : (
          /* Customer Dashboard */
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Open Jobs
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900">
                  {jobs.length}
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Total Worker Applicants
                </p>
                <p className="mt-1 text-3xl font-extrabold text-blue-600">
                  {jobs.reduce((sum, j) => sum + j.applicants.length, 0)}
                </p>
              </Card>
              <Card className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Need skilled help?
                  </p>
                  <p className="text-xs text-slate-500">
                    Reach verified local pros
                  </p>
                </div>
                <Link href="/jobs/new">
                  <PillButton variant="primary">
                    <Plus className="h-4 w-4" />
                    Post Job
                  </PillButton>
                </Link>
              </Card>
            </div>

            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-bold text-slate-900">
                    Active Job Posts & Applicants
                  </h3>
                </div>
                <Link
                  href="/jobs"
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Open Job Board
                </Link>
              </div>

              <div className="space-y-3">
                {jobs.slice(0, 5).map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        {job.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {job.trade} · {job.city} · {job.budget}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                        <Users className="h-3.5 w-3.5 text-blue-600" />
                        Applicants:
                      </span>
                      {job.applicants.length === 0 ? (
                        <span className="text-xs text-slate-400">
                          Awaiting applications
                        </span>
                      ) : (
                        job.applicants.map((wid) => (
                          <Link key={wid} href={`/worker/${wid}`}>
                            <WorkerIdBadge id={wid} />
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div>
              <h3 className="mb-4 text-lg font-bold text-slate-900">
                Verified Workers Near You
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {workers
                  .filter((w) => w.verified)
                  .slice(0, 3)
                  .map((w) => (
                    <WorkerCard key={w.id} worker={w} />
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
