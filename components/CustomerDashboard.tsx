'use client';

import React from 'react';
import Link from 'next/link';
import { Bookmark, Briefcase, Plus, Users } from 'lucide-react';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel } from '@/data/trades';
import { Card } from '@/components/ui/Card';
import { PillButton } from '@/components/ui/Button';
import { WorkerCard } from '@/components/WorkerCard';
import { WorkerIdBadge } from '@/components/ui/Badges';

export function CustomerDashboard() {
  const { workers, jobs, shortlistedWorkerIds, acceptApplicant, language } = useStore();
  const copy = tCopy(language);

  const myJobs = jobs.filter((j) => j.isCustomerCreated);
  const shortlistedWorkers = workers.filter((w) => shortlistedWorkerIds.includes(w.id));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase">
            {copy.dashboard.myJobs}
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{myJobs.length}</p>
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
            <p className="text-sm font-bold text-slate-900">{copy.jobs.postNew}</p>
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
                  <p className="text-base font-bold text-slate-900">{job.title}</p>
                  <p className="text-xs text-slate-500">
                    {getTradeLabel(job.trade, language)} · {job.city} · {job.budget}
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
