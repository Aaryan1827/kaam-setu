import React from 'react';
import { BadgeCheck, ShieldCheck } from 'lucide-react';
import type { Availability } from '@/types';

export function WorkerIdBadge({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-mono text-xs font-semibold tracking-tight text-blue-700">
      {id}
    </span>
  );
}

export function VerifiedBadge({ label = 'Verified' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-[#16A34A] ring-1 ring-green-200/80">
      <BadgeCheck className="h-3.5 w-3.5 fill-[#16A34A] text-white" />
      {label}
    </span>
  );
}

export function VerifiedTickOnly() {
  return (
    <span
      title="Kaam-Setu Verified"
      className="inline-flex items-center text-[#16A34A]"
    >
      <ShieldCheck className="h-4 w-4 fill-[#16A34A] text-white" />
    </span>
  );
}

export function AvailabilityBadge({
  availability,
  labels,
}: {
  availability: Availability;
  labels?: { available: string; busy: string; soon: string };
}) {
  const isAvailable = availability === 'Available';
  const isSoon = availability === 'Available Soon';
  const text = isAvailable
    ? (labels?.available ?? 'Available')
    : isSoon
      ? (labels?.soon ?? 'Available Soon')
      : (labels?.busy ?? 'Busy');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isAvailable
          ? 'bg-green-50 text-[#16A34A]'
          : isSoon
            ? 'bg-amber-50 text-amber-700'
            : 'bg-slate-100 text-slate-600'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isAvailable ? 'bg-[#16A34A]' : isSoon ? 'bg-amber-500' : 'bg-slate-400'
        }`}
      />
      {text}
    </span>
  );
}
