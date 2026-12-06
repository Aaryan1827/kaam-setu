'use client';

import React, { memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Bookmark, CheckSquare, MapPin, Square, Star } from 'lucide-react';
import type { Worker } from '@/types';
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

  return (
    <Link href={`/worker/${worker.id}`} className="block h-full">
      <Card interactive className="flex h-full flex-col justify-between p-5">
        <div>
          <div className="flex items-start gap-3.5">
            <Image
              src={worker.photo}
              alt={worker.name}
              width={64}
              height={64}
              unoptimized
              className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 bg-sky-50 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <WorkerIdBadge id={worker.id} />
                  {worker.verified && <VerifiedTickOnly />}
                  <KaamScoreBadge score={kaamScore} compact />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {avgRating}
                    <span className="font-normal text-slate-400">
                      ({workerReviews.length})
                    </span>
                  </span>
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
                      className={`rounded-full p-1.5 transition-colors cursor-pointer ${
                        isShortlisted
                          ? 'bg-sky-100 text-blue-600'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${isShortlisted ? 'fill-blue-600' : ''}`}
                      />
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-1.5 line-clamp-2 text-lg leading-snug font-bold text-slate-900">
                {worker.name}
              </h3>

              <div className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-blue-600">
                <TradeIcon trade={worker.trade} className="h-4 w-4 shrink-0" />
                <span>{tradeLabel}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">
                  {worker.experienceYears} {copy.workerCard.yearsExp}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 line-clamp-2 text-sm text-slate-600">{worker.bio}</p>

          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {worker.skills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                >
                  {skill}
                </span>
              ))}
            </div>
            {canShortlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleCompare(worker.id, copy.compare.maxToast);
                }}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  isCompared
                    ? 'border-blue-500 bg-sky-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {isCompared ? (
                  <CheckSquare className="h-3.5 w-3.5 text-blue-600" />
                ) : (
                  <Square className="h-3.5 w-3.5 text-slate-400" />
                )}
                <span>{isCompared ? copy.compare.added : copy.compare.btn}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <AvailabilityBadge
              availability={worker.availability}
              labels={{
                available: copy.workerCard.available,
                busy: copy.workerCard.busy,
                soon: copy.workerCard.soon,
              }}
            />
            <span className="hidden min-w-0 items-center gap-1 truncate text-xs text-slate-500 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{worker.city}</span>
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600">
            {copy.workerCard.viewProfile}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Card>
    </Link>
  );
});
