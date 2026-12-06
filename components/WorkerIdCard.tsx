'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { MapPin, Phone, Printer, Share2, Check } from 'lucide-react';
import type { Worker } from '@/types';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel } from '@/data/trades';
import { maskPhone } from '@/lib/format';
import { Card } from '@/components/ui/Card';
import { PillButton } from '@/components/ui/Button';
import {
  AvailabilityBadge,
  VerifiedBadge,
  WorkerIdBadge,
} from '@/components/ui/Badges';

const QrCodeBox = dynamic(
  () => import('@/components/QrCodeBox').then((m) => m.QrCodeBox),
  {
    ssr: false,
    loading: () => <div className="skeleton-shimmer h-[84px] w-[84px] rounded-xl" />,
  }
);

export function WorkerIdCard({
  worker,
  showPhone = false,
}: {
  worker: Worker;
  showPhone?: boolean;
}) {
  const { language } = useStore();
  const copy = tCopy(language);
  const tradeLabel = getTradeLabel(worker.trade, language);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => 'https://kaam-setu.in'
  );
  const [copied, setCopied] = useState(false);

  const profileUrl = `${origin}/worker/${worker.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-3">
      <Card
        id="printable-id-card"
        className="overflow-hidden border-slate-200 bg-white"
      >
        <div className="bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-5 py-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase opacity-90">
                KAAM-SETU DIGITAL ID
              </p>
              <p className="text-[11px] opacity-85">Har Hunar Ki Pehchaan</p>
            </div>
            <span className="rounded-full bg-white/20 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur-sm">
              {worker.id}
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start gap-4">
            <Image
              src={worker.photo}
              alt={worker.name}
              width={80}
              height={80}
              unoptimized
              className="h-20 w-20 shrink-0 rounded-2xl border border-slate-200 bg-sky-50 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <WorkerIdBadge id={worker.id} />
                {worker.verified && <VerifiedBadge label={copy.workerCard.verified} />}
              </div>
              <h2 className="mt-1.5 truncate text-xl font-bold text-slate-900">
                {worker.name}
              </h2>
              <p className="text-sm font-semibold text-blue-600">
                {tradeLabel} · {worker.experienceYears} {copy.workerCard.yearsExp}
              </p>
              <div className="mt-2">
                <AvailabilityBadge
                  availability={worker.availability}
                  labels={{
                    available: copy.workerCard.available,
                    busy: copy.workerCard.busy,
                    soon: copy.workerCard.soon,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="space-y-1.5 text-sm">
              <p className="flex items-center gap-1.5 text-slate-700">
                <MapPin className="h-4 w-4 text-blue-600" />
                <span>
                  {worker.area}, {worker.city}
                </span>
              </p>
              <p className="flex items-center gap-1.5 font-medium text-slate-800">
                <Phone className="h-4 w-4 text-[#16A34A]" />
                <span>{showPhone ? worker.phone : maskPhone(worker.phone)}</span>
              </p>
              {worker.dailyRate && (
                <p className="text-xs font-semibold text-slate-500">
                  Typical rate: {worker.dailyRate}
                </p>
              )}
            </div>

            <div className="shrink-0 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              <QrCodeBox
                value={profileUrl}
                size={84}
                bgColor="#FFFFFF"
                fgColor="#0F172A"
                level="M"
              />
            </div>
          </div>
          <p className="mt-2.5 text-center text-[11px] text-slate-500">
            Scan QR to verify {worker.id} portfolio & customer ratings
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2.5">
        <PillButton
          type="button"
          onClick={() => window.print()}
          className="w-full justify-center"
        >
          <Printer className="h-4 w-4 text-blue-600" />
          {copy.profile.printCard}
        </PillButton>
        <PillButton
          type="button"
          onClick={handleCopy}
          className="w-full justify-center"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#16A34A]" />
              {copy.profile.copied}
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-blue-600" />
              {copy.profile.shareProfile}
            </>
          )}
        </PillButton>
      </div>
    </div>
  );
}
