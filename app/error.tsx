'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app/error]', error.message);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-white to-slate-50 px-4 py-16">
      <div className="mx-auto max-w-lg">
        <Card className="space-y-4 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Something went wrong</h1>
          <p className="text-sm text-slate-600">
            We could not load this page cleanly. Please retry or return to the home
            page.
          </p>
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <PrimaryButton type="button" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              Try again
            </PrimaryButton>
            <Link href="/">
              <PillButton type="button" className="w-full justify-center py-3.5">
                Go Home
              </PillButton>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
