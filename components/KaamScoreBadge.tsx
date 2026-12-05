'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { KaamScoreResult, KaamScoreTier } from '@/lib/kaamScore';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';

const TIER_STYLES: Record<
  KaamScoreTier,
  { badge: string; stroke: string; bar: string }
> = {
  Expert: {
    badge: 'bg-green-50 text-[#16A34A] ring-green-200',
    stroke: '#16A34A',
    bar: 'bg-[#16A34A]',
  },
  Trusted: {
    badge: 'bg-sky-50 text-blue-700 ring-sky-200',
    stroke: '#2563EB',
    bar: 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8]',
  },
  Rising: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    stroke: '#D97706',
    bar: 'bg-amber-500',
  },
};

export function KaamScoreBadge({
  score,
  compact = false,
}: {
  score: KaamScoreResult;
  compact?: boolean;
}) {
  const { language } = useStore();
  const copy = tCopy(language);
  const style = TIER_STYLES[score.tier];
  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score.total / 100) * circumference;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${style.badge}`}
      title={`${copy.kaamScore.label}: ${score.total}/100 (${copy.kaamScore.tiers[score.tier]})`}
    >
      <svg className="h-5 w-5 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="opacity-20"
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          stroke={style.stroke}
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span>{score.total}</span>
      {!compact && (
        <span className="font-semibold opacity-90">
          · {copy.kaamScore.tiers[score.tier]}
        </span>
      )}
    </span>
  );
}

export function KaamScoreBreakdown({ score }: { score: KaamScoreResult }) {
  const { language } = useStore();
  const copy = tCopy(language);
  const [open, setOpen] = useState(false);
  const style = TIER_STYLES[score.tier];

  const rows = [
    {
      key: 'verifiedJobs',
      label: copy.kaamScore.factors.verifiedJobs,
      value: score.breakdown.verifiedJobs,
      max: 40,
    },
    {
      key: 'rating',
      label: copy.kaamScore.factors.rating,
      value: score.breakdown.rating,
      max: 25,
    },
    {
      key: 'experience',
      label: copy.kaamScore.factors.experience,
      value: score.breakdown.experience,
      max: 15,
    },
    {
      key: 'completeness',
      label: copy.kaamScore.factors.completeness,
      value: score.breakdown.completeness,
      max: 10,
    },
    {
      key: 'idVerified',
      label: copy.kaamScore.factors.idVerified,
      value: score.breakdown.idVerified,
      max: 10,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-900">
            {copy.kaamScore.label}
          </span>
          <KaamScoreBadge score={score} />
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
        >
          <span>{copy.kaamScore.howCalculated}</span>
          {open ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-2.5 border-t border-slate-200/80 pt-3">
          {rows.map((row) => {
            const pct = Math.round((row.value / row.max) * 100);
            return (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {row.value}/{row.max}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
