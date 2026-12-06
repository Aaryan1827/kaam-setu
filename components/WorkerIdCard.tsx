'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Check, MapPin, Phone, Printer, Share2 } from 'lucide-react';
import type { Worker } from '@/types';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel } from '@/data/trades';
import { maskPhone } from '@/lib/format';
import { computeKaamScore } from '@/lib/kaamScore';
import { Card } from '@/components/ui/Card';
import { PillButton } from '@/components/ui/Button';
import {
  AvailabilityBadge,
  VerifiedBadge,
  WorkerIdBadge,
} from '@/components/ui/Badges';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';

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
  const { language, reviews, kaamScores } = useStore();
  const copy = tCopy(language);
  const tradeLabel = getTradeLabel(worker.trade, language);
  const kaamScore = kaamScores[worker.id] ?? computeKaamScore(worker, reviews);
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
        className="overflow-hidden border-slate-200/80 bg-white ks-shadow-md"
      >
        {/* ID Header with subtle diagonal stripe pattern */}
        <div className="ks-id-stripes bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase">
                KAAM-SETU DIGITAL ID
              </p>
              <p className="text-[11px] text-sky-100">Har Hunar Ki Pehchaan</p>
            </div>
            <span className="rounded-full bg-white/20 px-3 py-1 font-mono text-xs font-bold text-white ring-1 ring-white/30 backdrop-blur-sm">
              {worker.id}
            </span>
          </div>
        </div>

        <div className="p-5">
          {/* Identity Block: Avatar with thick green verified ring + KaamScore */}
          <div className="flex items-start gap-4">
            <div
              className={`aspect-square h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sky-50 ${
                worker.verified
                  ? 'ring-[3px] ring-[#16A34A] ring-offset-2'
                  : 'border border-slate-200/80'
              }`}
            >
              <Image
                src={worker.photo}
                alt={worker.name}
                width={80}
                height={80}
                unoptimized
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <WorkerIdBadge id={worker.id} />
                {worker.verified && <VerifiedBadge label={copy.workerCard.verified} />}
              </div>
              <h2 className="mt-1.5 text-xl leading-snug font-bold text-slate-900">
                {worker.name}
              </h2>
              <p className="text-sm font-semibold text-blue-700">
                {tradeLabel} · {worker.experienceYears} {copy.workerCard.yearsExp}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <KaamScoreBadge score={kaamScore} />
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

          {/* Dashed perforation line above contact & framed QR block */}
          <div className="mt-5 border-t-2 border-dashed border-slate-200 pt-4">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
              <div className="space-y-1.5 text-sm">
                <p className="flex items-center gap-1.5 font-medium text-slate-700">
                  <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    {worker.area}, {worker.city}
                  </span>
                </p>
                <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Phone className="h-4 w-4 shrink-0 text-[#16A34A]" />
                  <span>{showPhone ? worker.phone : maskPhone(worker.phone)}</span>
                </p>
                {worker.dailyRate && (
                  <p className="text-xs font-semibold text-slate-600">
                    {worker.dailyRate}
                  </p>
                )}
              </div>

              {/* QR inside framed square with 4 corner marks */}
              <div className="relative shrink-0 rounded-xl bg-white p-2.5 ks-shadow-sm">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 left-1 h-2.5 w-2.5 rounded-tl border-t-2 border-l-2 border-[#2563EB]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 right-1 h-2.5 w-2.5 rounded-tr border-t-2 border-r-2 border-[#2563EB]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 rounded-bl border-b-2 border-l-2 border-[#2563EB]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 bottom-1 h-2.5 w-2.5 rounded-br border-r-2 border-b-2 border-[#2563EB]"
                />
                <QrCodeBox
                  value={profileUrl}
                  size={84}
                  bgColor="#FFFFFF"
                  fgColor="#0F172A"
                  level="M"
                />
              </div>
            </div>
            <p className="mt-2.5 text-center text-[11px] font-medium text-slate-600">
              Scan QR to verify {worker.id} portfolio &amp; KaamScore
            </p>
          </div>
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
