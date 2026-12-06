import React, { Suspense } from 'react';
import { WorkersClient } from '@/components/WorkersClient';

export default function WorkersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl p-6">
          <div className="skeleton-shimmer h-36 rounded-3xl" />
        </div>
      }
    >
      <WorkersClient />
    </Suspense>
  );
}
