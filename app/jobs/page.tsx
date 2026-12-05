'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  IdCard,
  IndianRupee,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { can } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeLabel, getTradeMeta } from '@/data/trades';
import type { Trade } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { IconSquareButton, PillButton, PrimaryButton } from '@/components/ui/Button';
import { TradeIcon } from '@/components/TradeIcon';
import { WorkerIdBadge } from '@/components/ui/Badges';

export default function JobsPage() {
  const { role, currentWorkerId } = useRole();
  const {
    jobs,
    workers,
    applyToJob,
    acceptApplicant,
    language,
  } = useStore();
  const copy = tCopy(language);

  const [selectedTrade, setSelectedTrade] = useState<Trade | 'All'>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');

  const activeWorker = currentWorkerId
    ? workers.find((w) => w.id === currentWorkerId) ?? null
    : null;

  const canPost = can(role, 'postJob');
  const canApply = can(role, 'applyToJob');

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (selectedTrade !== 'All' && job.trade !== selectedTrade) return false;
      if (selectedCity !== 'All' && job.city !== selectedCity) return false;
      return true;
    });
  }, [jobs, selectedTrade, selectedCity]);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={copy.jobs.title}
        subtitle={copy.jobs.subtitle}
        backHref="/"
        rightAction={
          canPost ? (
            <IconSquareButton href="/jobs/new" label={copy.jobs.postNew}>
              <Plus className="h-5 w-5 text-blue-600" />
            </IconSquareButton>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <Briefcase className="h-5 w-5" />
            </span>
            <div>
              {canApply ? (
                activeWorker ? (
                  <p className="text-sm font-semibold text-slate-900">
                    {activeWorker.name} ({activeWorker.id})
                  </p>
                ) : (
                  <p className="text-sm font-semibold text-slate-900">
                    {copy.jobs.workerCreateProfileFirst}
                  </p>
                )
              ) : (
                <p className="text-sm font-semibold text-slate-900">
                  {copy.jobs.customerApplyDisabled}
                </p>
              )}
              <p className="text-xs text-slate-500">
                {filteredJobs.length} {copy.stats.jobs.toLowerCase()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canApply && !activeWorker && (
              <Link href="/onboard">
                <PillButton variant="primary">
                  <IdCard className="h-4 w-4" />
                  {copy.nav.onboard}
                </PillButton>
              </Link>
            )}
            {canPost && (
              <Link href="/jobs/new">
                <PillButton variant="primary">
                  <Plus className="h-4 w-4" />
                  {copy.jobs.postNew}
                </PillButton>
              </Link>
            )}
          </div>
        </div>

        {/* Filter Chips */}
        <div className="mb-6 space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <Chip
              selected={selectedTrade === 'All'}
              onClick={() => setSelectedTrade('All')}
            >
              {copy.filters.allTrades}
            </Chip>
            {TRADES.map((t) => (
              <Chip
                key={t.id}
                selected={selectedTrade === t.id}
                onClick={() => setSelectedTrade(t.id)}
              >
                {getTradeLabel(t.id, language)}
              </Chip>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <Chip
              selected={selectedCity === 'All'}
              onClick={() => setSelectedCity('All')}
            >
              {copy.filters.allCities}
            </Chip>
            {CITIES.map((city) => (
              <Chip
                key={city}
                selected={selectedCity === city}
                onClick={() => setSelectedCity(city)}
              >
                {city}
              </Chip>
            ))}
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {filteredJobs.map((job) => {
            const tradeMeta = getTradeMeta(job.trade);
            const hasApplied =
              activeWorker && job.applicants.includes(activeWorker.id);
            const isHired =
              activeWorker &&
              (job.acceptedWorkerIds ?? []).includes(activeWorker.id);

            return (
              <Card key={job.id} interactive className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tradeMeta.accentBg} ${tradeMeta.accentText}`}
                      >
                        <TradeIcon trade={job.trade} className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="text-xs font-semibold text-blue-600">
                          {getTradeLabel(job.trade, language)}
                        </span>
                        <p className="font-mono text-xs text-slate-400">
                          {job.id}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-[#16A34A]">
                      {job.status ?? 'Open'}
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-slate-900">
                    {job.title}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {job.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      {job.area ? `${job.area}, ` : ''}
                      {job.city}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {job.budget.replace('₹', '')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      <Clock className="h-3.5 w-3.5" />
                      {job.duration}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Posted by {job.postedBy}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Users className="h-3.5 w-3.5 text-blue-600" />
                      {job.applicants.length} {copy.jobs.applicants}
                    </span>
                  </div>

                  {job.applicants.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {job.applicants.map((wid) => {
                        const accepted = (job.acceptedWorkerIds ?? []).includes(wid);
                        return (
                          <div key={wid} className="inline-flex items-center gap-1">
                            <Link href={`/worker/${wid}`}>
                              <WorkerIdBadge id={wid} />
                            </Link>
                            {canPost && job.isCustomerCreated && (
                              accepted ? (
                                <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-[#16A34A]">
                                  {copy.jobs.hired}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => acceptApplicant(job.id, wid)}
                                  className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-sky-100 cursor-pointer"
                                >
                                  {copy.jobs.acceptHire}
                                </button>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {canApply ? (
                    activeWorker ? (
                      isHired ? (
                        <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-100 py-3 text-sm font-semibold text-[#16A34A]">
                          <CheckCircle2 className="h-4 w-4" />
                          {copy.jobs.hired} ({activeWorker.id})
                        </div>
                      ) : hasApplied ? (
                        <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-50 py-3 text-sm font-semibold text-[#16A34A]">
                          <CheckCircle2 className="h-4 w-4" />
                          {copy.jobs.applied} ({activeWorker.id})
                        </div>
                      ) : (
                        <PrimaryButton
                          type="button"
                          onClick={() => applyToJob(job.id, activeWorker.id)}
                        >
                          {copy.jobs.applyNow} ({activeWorker.id})
                        </PrimaryButton>
                      )
                    ) : (
                      <Link href="/onboard" className="block">
                        <PillButton variant="secondary" className="w-full justify-center">
                          <IdCard className="h-4 w-4 text-blue-600" />
                          {copy.nav.onboard}
                        </PillButton>
                      </Link>
                    )
                  ) : (
                    <p className="rounded-2xl bg-slate-50 px-3 py-2.5 text-center text-xs text-slate-500">
                      {copy.jobs.customerApplyDisabled}
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
