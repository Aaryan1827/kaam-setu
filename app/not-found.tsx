import React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-white to-slate-50 px-4 py-16">
      <div className="mx-auto max-w-lg">
        <Card className="space-y-4 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
            <Search className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
          <p className="text-sm text-slate-600">
            The profile, job, or page you requested could not be found.
          </p>
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <Link href="/workers">
              <PrimaryButton type="button">Browse Workers</PrimaryButton>
            </Link>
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
