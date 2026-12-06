'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { IconSquareButton } from './Button';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  rightAction?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  rightAction,
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <header className="border-b border-slate-200/80 bg-gradient-to-b from-sky-100/80 via-sky-50/40 to-white">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          {backHref ? (
            <IconSquareButton href={backHref} label="Go back">
              <ArrowLeft className="h-5 w-5" />
            </IconSquareButton>
          ) : (
            <IconSquareButton label="Go back" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
            </IconSquareButton>
          )}

          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-slate-600 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex min-w-[44px] justify-end">
            {rightAction ?? <div className="h-11 w-11" aria-hidden="true" />}
          </div>
        </div>
      </div>
    </header>
  );
}
