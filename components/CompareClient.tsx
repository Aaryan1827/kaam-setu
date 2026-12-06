'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Scale } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useCompare } from '@/lib/compare-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';

const CompareTable = dynamic(
  () => import('@/components/CompareTable').then((m) => m.CompareTable),
  {
    loading: () => (
      <div className="skeleton-shimmer h-96 w-full rounded-3xl" />
    ),
  }
);

export function CompareClient() {
  const { role } = useRole();
  const { compareIds, removeCompare, clearCompare } = useCompare();
  const { workers, language } = useStore();
  const copy = tCopy(language);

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
        <CompareTable selected={selected} onRemove={removeCompare} />
      </div>
    </div>
  );
}
