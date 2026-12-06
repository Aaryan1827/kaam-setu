'use client';

import React, { memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Bookmark, CheckSquare, MapPin, Square, Star } from 'lucide-react';
import type { Trade, Worker } from '@/types';
import { useRole } from '@/lib/role-context';
import { useCompare } from '@/lib/compare-context';
import { can } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel } from '@/data/trades';
import { computeKaamScore } from '@/lib/kaamScore';
import { Card } from '@/components/ui/Card';
import {
  AvailabilityBadge,
  VerifiedTickOnly,
  WorkerIdBadge,
} from '@/components/ui/Badges';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';
import { TradeIcon } from '@/components/TradeIcon';

const TRADE_ACCENT_BAR: Record<Trade, string> = {
  Mason: 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8]',
  Electrician: 'bg-gradient-to-r from-amber-500 to-yellow-400',
  Plumber: 'bg-gradient-to-r from-cyan-600 to-sky-400',
  Carpenter: 'bg-gradient-to-r from-orange-500 to-amber-400',
  Painter: 'bg-gradient-to-r from-indigo-600 to-sky-400',
  Welder: 'bg-gradient-to-r from-[#16A34A] to-emerald-400',
};

export const WorkerCard = memo(function WorkerCard({ worker }: { worker: Worker }) {
  const { role } = useRole();
  const { compareIds, toggleCompare } = useCompare();
  const { language, reviews, kaamScores, shortlistedWorkerIds, toggleShortlist } =
    useStore();
  const copy = tCopy(language);
  const tradeLabel = getTradeLabel(worker.trade, language);
  const isShortlisted = shortlistedWorkerIds.includes(worker.id);
  const canShortlist = can(role, 'shortlistWorker');
  const isCompared = compareIds.includes(worker.id);
  const kaamScore = kaamScores[worker.id] ?? computeKaamScore(worker, reviews);
  const workerReviews = reviews.filter((r) => r.workerId === worker.id);
  const avgRating =
    workerReviews.length > 0
      ? (
          workerReviews.reduce((acc, r) => acc + r.rating, 0) / workerReviews.length
        ).toFixed(1)
      : '4.8';
  const extraSkillsCount = Math.max(0, worker.skills.length - 3);

  return (
    <Link href={`/worker/${worker.id}`} className="block h-full">
      <Card interactive className="flex h-full flex-col overflow-hidden">
        {/* Thin trade-coloured top accent bar */}
        <div className={`h-1.5 w-full ${TRADE_ACCENT_BAR[worker.trade]}`} />

        <div className="flex flex-1 flex-col p-5">
          {/* Top Row: Larger avatar with green verified ring + KaamScore focal badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={`aspect-square h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sky-50 ${
                  worker.verified
                    ? 'ring-2 ring-[#16A34A] ring-offset-2'
                    : 'border border-slate-200/80'
                }`}
              >
                <Image
                  src={worker.photo}
                  alt={worker.name}
                  width={80}
                  height={80}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <WorkerIdBadge id={worker.id} />
                  {worker.verified && <VerifiedTickOnly />}
                </div>
                <h3 className="mt-1.5 line-clamp-2 text-lg leading-snug font-bold text-slate-900">
                  {worker.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-blue-700">
                  <TradeIcon trade={worker.trade} className="h-4 w-4 shrink-0" />
                  <span>{tradeLabel}</span>
                  <span className="text-slate-400" aria-hidden="true">
                    •
                  </span>
                  <span className="font-medium text-slate-600">
                    {worker.experienceYears} {copy.workerCard.yearsExp}
                  </span>
                </div>
              </div>
            </div>

            {canShortlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleShortlist(worker.id);
                }}
                aria-label={
                  isShortlisted
                    ? copy.workerCard.shortlisted
                    : copy.workerCard.shortlist
                }
                title={
                  isShortlisted
                    ? copy.workerCard.shortlisted
                    : copy.workerCard.shortlist
                }
                className={`shrink-0 rounded-lg p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 cursor-pointer ${
                  isShortlisted
                    ? 'bg-sky-100 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${isShortlisted ? 'fill-blue-700' : ''}`}
                />
              </button>
            )}
          </div>

          {/* Focal KaamScore ring + Star Rating */}
          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-slate-50/90 px-3 py-2 ring-1 ring-slate-200/70">
            <KaamScoreBadge score={kaamScore} />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{avgRating}</span>
              <span className="font-normal text-slate-600">
                ({workerReviews.length})
              </span>
            </span>
          </div>

          <p className="mt-3 line-clamp-2 text-sm text-slate-600">{worker.bio}</p>

          {/* Max 3 skills + "+n" */}
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {worker.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
            {extraSkillsCount > 0 && (
              <span className="rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                +{extraSkillsCount}
              </span>
            )}
          </div>

          {/* Pinned bottom meta & action row */}
          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
              <div className="flex min-w-0 items-center gap-2">
                <AvailabilityBadge
                  availability={worker.availability}
                  labels={{
                    available: copy.workerCard.available,
                    busy: copy.workerCard.busy,
                    soon: copy.workerCard.soon,
                  }}
                />
                <span className="hidden min-w-0 items-center gap-1 truncate text-xs font-medium text-slate-600 sm:inline-flex">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{worker.city}</span>
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {canShortlist && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleCompare(worker.id, copy.compare.maxToast);
                    }}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 cursor-pointer ${
                      isCompared
                        ? 'border-blue-500 bg-sky-50 text-blue-700'
                        : 'border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isCompared ? (
                      <CheckSquare className="h-3.5 w-3.5 text-blue-600" />
                    ) : (
                      <Square className="h-3.5 w-3.5 text-slate-500" />
                    )}
                    <span>{isCompared ? copy.compare.added : copy.compare.btn}</span>
                  </button>
                )}

                <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-700">
                  {copy.workerCard.viewProfile}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
});
