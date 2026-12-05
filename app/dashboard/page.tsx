'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  FolderPlus,
  IdCard,
  Plus,
  RotateCcw,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { can } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel, getTradeMeta } from '@/data/trades';
import type { Availability, Worker } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { WorkerIdCard } from '@/components/WorkerIdCard';
import { WorkerCard } from '@/components/WorkerCard';
import { WorkerIdBadge } from '@/components/ui/Badges';

function computeCompleteness(worker: Worker): number {
  const checks = [
    Boolean(worker.name.trim()),
    Boolean(worker.bio.trim() && worker.bio.length >= 20),
    worker.skills.length >= 2,
    Boolean(worker.phone.trim()),
    Boolean(worker.dailyRate?.trim()),
    worker.projects.length >= 1,
    worker.verified,
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

function WorkerDashboard() {
  const { currentWorkerId, setCurrentWorkerId } = useRole();
  const {
    workers,
    jobs,
    language,
    updateWorkerAvailability,
    addProjectToWorker,
    applyToJob,
  } = useStore();
  const copy = tCopy(language);

  const currentWorker = currentWorkerId
    ? workers.find((w) => w.id === currentWorkerId) ?? null
    : null;

  const [projectTitle, setProjectTitle] = useState('');
  const [projectCategory, setProjectCategory] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectAdded, setProjectAdded] = useState(false);

  if (!currentWorker) {
    return (
      <Card className="mx-auto max-w-2xl space-y-5 p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
          <IdCard className="h-7 w-7" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {copy.dashboard.noWorkerYetTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {copy.dashboard.noWorkerYetDesc}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/onboard">
            <PrimaryButton type="button">
              <IdCard className="h-5 w-5" />
              {copy.nav.onboard}
            </PrimaryButton>
          </Link>
          <PillButton
            type="button"
            onClick={() => setCurrentWorkerId('KS-0001')}
            className="justify-center py-3.5"
          >
            {copy.dashboard.loadDemoWorker}
          </PillButton>
        </div>
      </Card>
    );
  }

  const completeness = computeCompleteness(currentWorker);
  const myApplications = jobs.filter((j) =>
    j.applicants.includes(currentWorker.id)
  );
  const recommendedJobs = jobs
    .filter(
      (j) =>
        !j.applicants.includes(currentWorker.id) &&
        (j.trade === currentWorker.trade || j.city === currentWorker.city)
    )
    .slice(0, 3);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim()) return;
    const tradeMeta = getTradeMeta(currentWorker.trade);
    addProjectToWorker(currentWorker.id, {
      title: projectTitle.trim(),
      category: projectCategory.trim() || `${currentWorker.trade} Project`,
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
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Profile Completeness, Availability, Printable QR ID */}
      <div className="space-y-4 lg:col-span-5">
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-bold text-slate-900">
                {copy.dashboard.completeness}
              </span>
            </div>
            <span className="font-mono text-sm font-extrabold text-blue-600">
              {completeness}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] transition-all duration-300"
              style={{ width: `${completeness}%` }}
            />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 text-xs font-semibold text-slate-500 uppercase">
              Availability ({currentWorker.id})
            </p>
            <div className="flex flex-wrap gap-2">
              {(['Available', 'Available Soon', 'Busy'] as Availability[]).map(
                (status) => (
                  <Chip
                    key={status}
                    selected={currentWorker.availability === status}
                    onClick={() =>
                      updateWorkerAvailability(currentWorker.id, status)
                    }
                  >
                    {status}
                  </Chip>
                )
              )}
            </div>
          </div>
        </Card>

        <WorkerIdCard worker={currentWorker} />
      </div>

      {/* Right: Applications, Add Project, Recommended Jobs */}
      <div className="space-y-6 lg:col-span-7">
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-bold text-slate-900">
                {copy.dashboard.myApplications} ({myApplications.length})
              </h3>
            </div>
            <Link
              href="/jobs"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              {copy.sections.viewAll}
            </Link>
          </div>

          {myApplications.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
              {copy.dashboard.noApplications}
            </p>
          ) : (
            <div className="space-y-2.5">
              {myApplications.map((job) => {
                const isHired = (job.acceptedWorkerIds ?? []).includes(
                  currentWorker.id
                );
                return (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {job.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {job.city} · {job.budget} · {job.duration}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-auto ${
                        isHired
                          ? 'bg-green-100 text-[#16A34A]'
                          : 'bg-sky-50 text-blue-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isHired ? copy.jobs.hired : copy.jobs.applied}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2">
            <FolderPlus className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-bold text-slate-900">
              {copy.dashboard.addProject}
            </h3>
          </div>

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
              {projectAdded ? 'Added to Portfolio!' : copy.dashboard.addProject}
            </PrimaryButton>
          </form>
        </Card>

        {recommendedJobs.length > 0 && (
          <Card className="p-6">
            <h3 className="mb-4 text-lg font-bold text-slate-900">
              Open {getTradeLabel(currentWorker.trade, language)} Jobs
            </h3>
            <div className="space-y-3">
              {recommendedJobs.map((job) => (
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
                  <PillButton
                    variant="primary"
                    onClick={() => applyToJob(job.id, currentWorker.id)}
                  >
                    {copy.jobs.applyNow}
                  </PillButton>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function CustomerDashboard() {
  const {
    workers,
    jobs,
    shortlistedWorkerIds,
    acceptApplicant,
    language,
  } = useStore();
  const copy = tCopy(language);

  const myJobs = jobs.filter((j) => j.isCustomerCreated);
  const shortlistedWorkers = workers.filter((w) =>
    shortlistedWorkerIds.includes(w.id)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {copy.dashboard.myJobs}
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">
            {myJobs.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {copy.dashboard.shortlistTitle}
          </p>
          <p className="mt-1 text-3xl font-extrabold text-blue-600">
            {shortlistedWorkers.length}
          </p>
        </Card>
        <Card className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-bold text-slate-900">
              {copy.jobs.postNew}
            </p>
            <p className="text-xs text-slate-500">{copy.jobs.subtitle}</p>
          </div>
          <Link href="/jobs/new">
            <PillButton variant="primary">
              <Plus className="h-4 w-4" />
              {copy.nav.postJob}
            </PillButton>
          </Link>
        </Card>
      </div>

      {/* My Posted Jobs & Applicants */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-bold text-slate-900">
              {copy.dashboard.myJobs}
            </h3>
          </div>
          <Link
            href="/jobs/new"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            {copy.jobs.postNew}
          </Link>
        </div>

        {myJobs.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">
            {copy.dashboard.noJobsPosted}
          </p>
        ) : (
          <div className="space-y-3">
            {myJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-base font-bold text-slate-900">
                    {job.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getTradeLabel(job.trade, language)} · {job.city} ·{' '}
                    {job.budget}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <Users className="h-3.5 w-3.5 text-blue-600" />
                    {copy.dashboard.applicantsLabel}:
                  </span>
                  {job.applicants.length === 0 ? (
                    <span className="text-xs text-slate-400">0</span>
                  ) : (
                    job.applicants.map((wid) => {
                      const accepted = (job.acceptedWorkerIds ?? []).includes(wid);
                      return (
                        <div key={wid} className="inline-flex items-center gap-1.5">
                          <Link href={`/worker/${wid}`}>
                            <WorkerIdBadge id={wid} />
                          </Link>
                          {accepted ? (
                            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-[#16A34A]">
                              {copy.jobs.hired}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => acceptApplicant(job.id, wid)}
                              className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-sky-100 cursor-pointer"
                            >
                              {copy.jobs.acceptHire}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Shortlisted Workers */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-bold text-slate-900">
            {copy.dashboard.shortlistTitle} ({shortlistedWorkers.length})
          </h3>
        </div>

        {shortlistedWorkers.length === 0 ? (
          <Card className="p-6 text-center text-sm text-slate-500">
            {copy.dashboard.noShortlist}
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shortlistedWorkers.map((w) => (
              <WorkerCard key={w.id} worker={w} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { role, setRole } = useRole();
  const { resetDemoData, language } = useStore();
  const copy = tCopy(language);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={
          can(role, 'addProject')
            ? copy.dashboard.workerTitle
            : copy.dashboard.customerTitle
        }
        subtitle={copy.dashboard.subtitle}
        backHref="/"
        rightAction={
          <PillButton
            onClick={resetDemoData}
            title="Reset demo state"
            className="px-3 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.filters.reset}</span>
          </PillButton>
        }
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Demo mode switcher banner */}
        <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                  {copy.role.switchHint}
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  {role === 'worker' ? copy.role.worker : copy.role.customer}
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                {copy.role.modalSubtitle}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Chip
              selected={role === 'customer'}
              onClick={() => setRole('customer')}
            >
              {copy.role.customer}
            </Chip>
            <Chip
              selected={role === 'worker'}
              onClick={() => setRole('worker')}
            >
              {copy.role.worker}
            </Chip>
          </div>
        </Card>

        {role === 'worker' ? <WorkerDashboard /> : <CustomerDashboard />}
      </div>
    </div>
  );
}
