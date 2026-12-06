'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Scale, X } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useCompare } from '@/lib/compare-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { PillButton } from '@/components/ui/Button';

export function CompareBar() {
  const pathname = usePathname();
  const { role } = useRole();
  const { compareIds, clearCompare } = useCompare();
  const { workers, language } = useStore();
  const copy = tCopy(language);

  if (role !== 'customer' || compareIds.length === 0 || pathname === '/compare') {
    return null;
  }

  const selectedWorkers = compareIds
    .map((id) => workers.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w));

  const canCompareNow = selectedWorkers.length >= 2;

  return (
    <div className="fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 md:bottom-5">
      <div className="flex w-full max-w-2xl items-center justify-between gap-3 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2.5 ks-shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex -space-x-2">
            {selectedWorkers.map((w) => (
              <Image
                key={w.id}
                src={w.photo}
                alt={w.name}
                title={w.name}
                width={36}
                height={36}
                unoptimized
                className="h-9 w-9 rounded-full border-2 border-white bg-sky-50 object-cover shadow-sm"
              />
            ))}
          </div>
          <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
            {selectedWorkers.length}/3 {copy.compare.barSelected}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            {copy.compare.clear}
          </button>

          {canCompareNow ? (
            <Link href="/compare">
              <PillButton variant="primary" className="px-4 py-2 text-xs sm:text-sm">
                <Scale className="h-3.5 w-3.5" />
                {copy.compare.compareNow}
              </PillButton>
            </Link>
          ) : (
            <PillButton
              variant="primary"
              disabled
              className="px-4 py-2 text-xs sm:text-sm"
            >
              <Scale className="h-3.5 w-3.5" />
              {copy.compare.compareNow}
            </PillButton>
          )}
        </div>
      </div>
    </div>
  );
}
