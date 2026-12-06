'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Eye,
  MapPin,
  Phone,
  Scale,
  Star,
  X,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useCompare } from '@/lib/compare-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel } from '@/data/trades';
import { computeKaamScore } from '@/lib/kaamScore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import {
  AvailabilityBadge,
  VerifiedTickOnly,
  WorkerIdBadge,
} from '@/components/ui/Badges';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';

function BestPill({ label }: { label: string }) {
  return (
    <span className="ml-1.5 inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-[#16A34A] ring-1 ring-green-200">
      {label}
    </span>
  );
}

export default function ComparePage() {
  const { role } = useRole();
  const { compareIds, removeCompare, clearCompare } = useCompare();
  const { workers, reviews, language } = useStore();
  const copy = tCopy(language);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  if (role !== 'customer') {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader title={copy.compare.pageTitle} backHref="/workers" />
        <div className="mx-auto max-w-xl px-4 py-12">
          <Card className="space-y-4 p-8 text-center">
            <Scale className="mx-auto h-10 w-10 text-blue-600" />
            <p className="text-base font-semibold text-slate-800">
              {copy.compare.customerOnly}
            </p>
            <Link href="/dashboard" className="block">
              <PrimaryButton type="button">{copy.nav.dashboard}</PrimaryButton>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  const selected = compareIds
    .map((id) => workers.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w));

  if (selected.length < 2) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader
          title={copy.compare.pageTitle}
          subtitle={copy.compare.pageSubtitle}
          backHref="/workers"
        />
        <div className="mx-auto max-w-xl px-4 py-12">
          <Card className="space-y-4 p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <Scale className="h-7 w-7" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              {copy.compare.emptyTitle}
            </h2>
            <p className="text-sm text-slate-500">{copy.compare.emptyDesc}</p>
            <Link href="/workers" className="block pt-2">
              <PrimaryButton type="button">
                {copy.compare.browseWorkers}
              </PrimaryButton>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  const enriched = selected.map((worker) => {
    const kaamScore = computeKaamScore(worker, reviews);
    const workerReviews = reviews.filter((r) => r.workerId === worker.id);
    const avgRating =
      workerReviews.length > 0
        ? workerReviews.reduce((sum, r) => sum + r.rating, 0) /
          workerReviews.length
        : 0;
    return {
      worker,
      kaamScore,
      verifiedJobs: worker.verifiedJobsCount ?? 0,
      avgRating,
      reviewCount: workerReviews.length,
      experience: worker.experienceYears,
      projectsCount: worker.projects.length,
    };
  });

  const maxScore = Math.max(...enriched.map((e) => e.kaamScore.total));
  const maxJobs = Math.max(...enriched.map((e) => e.verifiedJobs));
  const maxRating = Math.max(...enriched.map((e) => e.avgRating));
  const maxExp = Math.max(...enriched.map((e) => e.experience));
  const maxProjects = Math.max(...enriched.map((e) => e.projectsCount));

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={copy.compare.pageTitle}
        subtitle={copy.compare.pageSubtitle}
        backHref="/workers"
        rightAction={
          <PillButton onClick={clearCompare} className="px-3 py-2 text-xs">
            {copy.compare.clear}
          </PillButton>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  <th className="w-44 p-4 text-xs font-bold tracking-wide text-slate-500 uppercase">
                    {copy.compare.pageTitle}
                  </th>
                  {enriched.map(({ worker }) => (
                    <th key={worker.id} className="min-w-[200px] p-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/worker/${worker.id}`}
                          className="flex items-center gap-3 hover:opacity-90"
                        >
                          <img
                            src={worker.photo}
                            alt={worker.name}
                            className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 bg-sky-50 object-cover"
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <WorkerIdBadge id={worker.id} />
                              {worker.verified && <VerifiedTickOnly />}
                            </div>
                            <p className="mt-1 text-base font-bold text-slate-900">
                              {worker.name}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCompare(worker.id)}
                          aria-label={`${copy.compare.remove} ${worker.name}`}
                          title={copy.compare.remove}
                          className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-sm">
                {/* Trade */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.trade}
                  </td>
                  {enriched.map(({ worker }) => (
                    <td key={worker.id} className="p-4 font-semibold text-blue-700">
                      {getTradeLabel(worker.trade, language)}
                    </td>
                  ))}
                </tr>

                {/* KaamScore */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.kaamScore}
                  </td>
                  {enriched.map(({ worker, kaamScore }) => {
                    const isBest = kaamScore.total === maxScore && maxScore > 0;
                    return (
                      <td
                        key={worker.id}
                        className={`p-4 ${isBest ? 'bg-green-50/40' : ''}`}
                      >
                        <div className="flex items-center">
                          <KaamScoreBadge score={kaamScore} />
                          {isBest && <BestPill label={copy.compare.best} />}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Verified Jobs */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.verifiedJobs}
                  </td>
                  {enriched.map(({ worker, verifiedJobs }) => {
                    const isBest = verifiedJobs === maxJobs && maxJobs > 0;
                    return (
                      <td
                        key={worker.id}
                        className={`p-4 font-semibold text-slate-900 ${
                          isBest ? 'bg-green-50/40' : ''
                        }`}
                      >
                        {verifiedJobs}
                        {isBest && <BestPill label={copy.compare.best} />}
                      </td>
                    );
                  })}
                </tr>

                {/* Avg Rating */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.avgRating}
                  </td>
                  {enriched.map(({ worker, avgRating, reviewCount }) => {
                    const isBest = avgRating === maxRating && maxRating > 0;
                    return (
                      <td
                        key={worker.id}
                        className={`p-4 ${isBest ? 'bg-green-50/40' : ''}`}
                      >
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {reviewCount > 0 ? avgRating.toFixed(1) : '—'}
                          <span className="text-xs font-normal text-slate-400">
                            ({reviewCount})
                          </span>
                        </span>
                        {isBest && <BestPill label={copy.compare.best} />}
                      </td>
                    );
                  })}
                </tr>

                {/* Experience */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.experience}
                  </td>
                  {enriched.map(({ worker, experience }) => {
                    const isBest = experience === maxExp && maxExp > 0;
                    return (
                      <td
                        key={worker.id}
                        className={`p-4 font-semibold text-slate-900 ${
                          isBest ? 'bg-green-50/40' : ''
                        }`}
                      >
                        {experience} {copy.workerCard.yearsExp}
                        {isBest && <BestPill label={copy.compare.best} />}
                      </td>
                    );
                  })}
                </tr>

                {/* City */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.city}
                  </td>
                  {enriched.map(({ worker }) => (
                    <td key={worker.id} className="p-4 text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {worker.area}, {worker.city}
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Availability */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.availability}
                  </td>
                  {enriched.map(({ worker }) => (
                    <td key={worker.id} className="p-4">
                      <AvailabilityBadge
                        availability={worker.availability}
                        labels={{
                          available: copy.workerCard.available,
                          busy: copy.workerCard.busy,
                          soon: copy.workerCard.soon,
                        }}
                      />
                    </td>
                  ))}
                </tr>

                {/* Top Skills */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.topSkills}
                  </td>
                  {enriched.map(({ worker }) => (
                    <td key={worker.id} className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {worker.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Portfolio Projects */}
                <tr>
                  <td className="p-4 font-semibold text-slate-600">
                    {copy.compare.rows.projects}
                  </td>
                  {enriched.map(({ worker, projectsCount }) => {
                    const isBest =
                      projectsCount === maxProjects && maxProjects > 0;
                    return (
                      <td
                        key={worker.id}
                        className={`p-4 font-semibold text-slate-900 ${
                          isBest ? 'bg-green-50/40' : ''
                        }`}
                      >
                        {projectsCount}
                        {isBest && <BestPill label={copy.compare.best} />}
                      </td>
                    );
                  })}
                </tr>

                {/* Actions */}
                <tr className="bg-slate-50/50">
                  <td className="p-4 font-semibold text-slate-600" />
                  {enriched.map(({ worker }) => {
                    const isRevealed = revealedIds.includes(worker.id);
                    return (
                      <td key={worker.id} className="p-4">
                        <div className="flex gap-2">
                          {isRevealed ? (
                            <a
                              href={`tel:${worker.phone.replace(/\s+/g, '')}`}
                              className="flex-1"
                            >
                              <PillButton className="w-full justify-center px-3 py-2 text-xs">
                                <Phone className="h-3.5 w-3.5 text-[#16A34A]" />
                                {worker.phone}
                              </PillButton>
                            </a>
                          ) : (
                            <PillButton
                              type="button"
                              onClick={() =>
                                setRevealedIds((prev) => [...prev, worker.id])
                              }
                              className="flex-1 justify-center px-3 py-2 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5 text-blue-600" />
                              {copy.profile.showContact}
                            </PillButton>
                          )}
                          <Link href="/jobs/new" className="flex-1">
                            <PillButton
                              variant="primary"
                              className="w-full justify-center px-3 py-2 text-xs"
                            >
                              <Briefcase className="h-3.5 w-3.5" />
                              {copy.compare.hire}
                            </PillButton>
                          </Link>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
