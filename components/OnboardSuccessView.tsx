'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Language, Worker } from '@/types';
import { tCopy } from '@/data/i18n';
import { computeKaamScore } from '@/lib/kaamScore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/Button';
import { WorkerIdCard } from '@/components/WorkerIdCard';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';

export function OnboardSuccessView({
  worker,
  language,
}: {
  worker: Worker;
  language: Language;
}) {
  const copy = tCopy(language);
  const initialScore = computeKaamScore(worker, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={copy.onboard.createdTitle}
        subtitle={worker.id}
        backHref="/dashboard"
      />
      <div className="mx-auto max-w-xl space-y-5 px-4 py-8">
        <Card className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-[#16A34A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {copy.onboard.createdTitle}
          </h2>
          <p className="text-sm text-slate-600">{copy.onboard.createdSubtitle}</p>
          <div className="flex justify-center">
            <KaamScoreBadge score={initialScore} />
          </div>
        </Card>

        <WorkerIdCard worker={worker} showPhone />

        <Link href={`/worker/${worker.id}`} className="block">
          <PrimaryButton type="button">
            <span>{copy.onboard.viewFullProfile}</span>
            <ArrowRight className="h-5 w-5" />
          </PrimaryButton>
        </Link>
      </div>
    </div>
  );
}
