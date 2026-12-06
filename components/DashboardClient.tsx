'use client';

import React from 'react';
import { RotateCcw, UserCheck } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { can } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton } from '@/components/ui/Button';
import { WorkerDashboard } from '@/components/WorkerDashboard';
import { CustomerDashboard } from '@/components/CustomerDashboard';

export function DashboardClient() {
  const { role, setRole } = useRole();
  const { resetDemoData, language } = useStore();
  const copy = tCopy(language);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={
          can(role, 'addProject')
            ? copy.dashboard.workerTitle
            : copy.dashboard.customerTitle
        }
        subtitle={copy.dashboard.subtitle}
        backHref="/"
        rightAction={
          <PillButton
            onClick={resetDemoData}
            title="Reset demo state"
            className="px-3 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.filters.reset}</span>
          </PillButton>
        }
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                  {copy.role.switchHint}
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  {role === 'worker' ? copy.role.worker : copy.role.customer}
                </h2>
              </div>
              <p className="text-xs text-slate-500">{copy.role.modalSubtitle}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Chip selected={role === 'customer'} onClick={() => setRole('customer')}>
              {copy.role.customer}
            </Chip>
            <Chip selected={role === 'worker'} onClick={() => setRole('worker')}>
              {copy.role.worker}
            </Chip>
          </div>
        </Card>

        {role === 'worker' ? <WorkerDashboard /> : <CustomerDashboard />}
      </div>
    </div>
  );
}
