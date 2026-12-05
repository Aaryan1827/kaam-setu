'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import type { UserRole } from '@/types';
import { Card } from '@/components/ui/Card';

interface RoleGateProps {
  allowedRole: UserRole;
  redirectTo?: string;
  children: React.ReactNode;
}

export function RoleGate({
  allowedRole,
  redirectTo = '/dashboard',
  children,
}: RoleGateProps) {
  const router = useRouter();
  const { role, roleChosen, hydrated, showToast } = useRole();
  const { language } = useStore();
  const copy = tCopy(language);

  const isAllowed = role === allowedRole;

  useEffect(() => {
    if (!hydrated || !roleChosen) return;
    if (!isAllowed) {
      showToast(
        allowedRole === 'worker'
          ? copy.role.workerOnlyToast
          : copy.role.customerOnlyToast
      );
      router.replace(redirectTo);
    }
  }, [
    hydrated,
    roleChosen,
    isAllowed,
    allowedRole,
    redirectTo,
    showToast,
    router,
    copy.role.workerOnlyToast,
    copy.role.customerOnlyToast,
  ]);

  if (!hydrated || !roleChosen) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="skeleton-shimmer h-48 rounded-3xl" />
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <Card className="p-8 text-center">
          <p className="text-base font-semibold text-slate-800">
            {allowedRole === 'worker'
              ? copy.role.workerOnlyToast
              : copy.role.customerOnlyToast}
          </p>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
