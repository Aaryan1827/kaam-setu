'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Briefcase, CheckCircle2, FolderPlus, IdCard, Sparkles } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel, getTradeMeta } from '@/data/trades';
import type { Availability, Worker } from '@/types';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { WorkerIdCard } from '@/components/WorkerIdCard';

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
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function WorkerDashboard() {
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
    ? (workers.find((w) => w.id === currentWorkerId) ?? null)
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
  const myApplications = jobs.filter((j) => j.applicants.includes(currentWorker.id));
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
                    onClick={() => updateWorkerAvailability(currentWorker.id, status)}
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
                      <p className="text-sm font-bold text-slate-900">{job.title}</p>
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
                    <p className="text-sm font-bold text-slate-900">{job.title}</p>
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
