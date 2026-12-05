'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeMeta } from '@/data/trades';
import type { Trade } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { IconSquareButton, PillButton, PrimaryButton } from '@/components/ui/Button';
import { TradeIcon } from '@/components/TradeIcon';
import { WorkerIdBadge } from '@/components/ui/Badges';

export default function JobsPage() {
  const {
    jobs,
    role,
    setRole,
    activeWorkerId,
    workers,
    applyToJob,
    language,
  } = useStore();
  const copy = tCopy(language);

  const [selectedTrade, setSelectedTrade] = useState<Trade | 'All'>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');

  const activeWorker =
    workers.find((w) => w.id === activeWorkerId) ?? workers[0];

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
          <IconSquareButton href="/jobs/new" label={copy.jobs.postNew}>
            <Plus className="h-5 w-5 text-blue-600" />
          </IconSquareButton>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top bar: Role banner + Post Job button */}
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <Briefcase className="h-5 w-5" />
            </span>
            <div>
              {role === 'worker' && activeWorker ? (
                <p className="text-sm font-semibold text-slate-900">
                  Applying as{' '}
                  <span className="text-blue-600">
                    {activeWorker.name} ({activeWorker.id})
                  </span>
                </p>
              ) : (
                <p className="text-sm font-semibold text-slate-900">
                  Viewing as Customer — Switch to Worker mode to apply to jobs
                </p>
              )}
              <p className="text-xs text-slate-500">
                {filteredJobs.length} open opportunities across Indian cities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {role === 'customer' ? (
              <PillButton onClick={() => setRole('worker')}>
                Switch to Worker
              </PillButton>
            ) : null}
            <Link href="/jobs/new">
              <PillButton variant="primary">
                <Plus className="h-4 w-4" />
                {copy.jobs.postNew}
              </PillButton>
            </Link>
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
                {language === 'hi' ? t.labelHi : t.labelEn}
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
                          {language === 'hi'
                            ? tradeMeta.labelHi
                            : tradeMeta.labelEn}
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
                    <div className="flex flex-wrap gap-1.5">
                      {job.applicants.map((wid) => (
                        <Link key={wid} href={`/worker/${wid}`}>
                          <WorkerIdBadge id={wid} />
                        </Link>
                      ))}
                    </div>
                  )}

                  {role === 'worker' && activeWorker ? (
                    hasApplied ? (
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
                    <PillButton
                      type="button"
                      onClick={() => setRole('worker')}
                      className="w-full justify-center"
                    >
                      Switch to Worker Mode to Apply
                    </PillButton>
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
