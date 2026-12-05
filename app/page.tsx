'use client';

import React from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  IdCard,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES } from '@/data/trades';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import {
  AvailabilityBadge,
  VerifiedBadge,
  WorkerIdBadge,
} from '@/components/ui/Badges';
import { TradeGrid } from '@/components/TradeGrid';
import { WorkerCard } from '@/components/WorkerCard';
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';

export default function HomePage() {
  const { workers, jobs, language } = useStore();
  const copy = tCopy(language);
  const featuredWorkers = workers.slice(0, 6);
  const spotlight = workers[0];

  return (
    <div className="bg-slate-50">
      {/* Hero with sky-blue -> white gradient */}
      <section className="bg-gradient-to-b from-sky-100 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 lg:px-8 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left hero copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                {copy.hero.badge}
              </div>

              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                {copy.hero.title}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {copy.hero.subtitle}
              </p>

              <p className="text-sm font-semibold text-blue-700">
                {copy.tagline}
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/workers" className="sm:w-auto">
                  <PrimaryButton fullWidth className="sm:w-auto sm:px-7">
                    <Search className="h-5 w-5" />
                    {copy.hero.ctaFind}
                  </PrimaryButton>
                </Link>
                <div className="flex gap-2.5">
                  <Link href="/onboard" className="flex-1 sm:flex-initial">
                    <PillButton variant="secondary" className="w-full py-3.5 px-5">
                      <IdCard className="h-4 w-4 text-blue-600" />
                      {copy.hero.ctaCreateId}
                    </PillButton>
                  </Link>
                  <Link href="/jobs/new" className="flex-1 sm:flex-initial">
                    <PillButton variant="secondary" className="w-full py-3.5 px-5">
                      <Briefcase className="h-4 w-4 text-blue-600" />
                      {copy.hero.ctaPostJob}
                    </PillButton>
                  </Link>
                </div>
              </div>

              {/* Trust stats strip */}
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {[
                  {
                    value: `${workers.filter((w) => w.verified).length}+`,
                    label: copy.stats.workers,
                  },
                  { value: `${TRADES.length}`, label: copy.stats.trades },
                  { value: `${CITIES.length}`, label: copy.stats.cities },
                  { value: `${jobs.length}`, label: copy.stats.jobs },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 shadow-sm"
                  >
                    <p className="text-xl font-extrabold text-slate-900">
                      {stat.value}
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right spotlight: Live Worker ID + Before/After showcase */}
            {spotlight && (
              <div className="lg:col-span-5">
                <Card className="overflow-hidden border-slate-200 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={spotlight.photo}
                        alt={spotlight.name}
                        className="h-14 w-14 rounded-2xl border border-slate-200 bg-sky-50 object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <WorkerIdBadge id={spotlight.id} />
                          {spotlight.verified && (
                            <VerifiedBadge label={copy.workerCard.verified} />
                          )}
                        </div>
                        <p className="mt-1 text-base font-bold text-slate-900">
                          {spotlight.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {spotlight.trade} · {spotlight.area}, {spotlight.city}
                        </p>
                      </div>
                    </div>

                    <div className="hidden rounded-2xl border border-slate-200 bg-slate-50 p-1.5 sm:block">
                      <QRCodeSVG
                        value={`https://kaam-setu.in/worker/${spotlight.id}`}
                        size={56}
                        bgColor="#F8FAFC"
                        fgColor="#0F172A"
                      />
                    </div>
                  </div>

                  {spotlight.projects[0] && (
                    <div className="mt-4">
                      <BeforeAfterSlider
                        beforeImg={spotlight.projects[0].beforeImg}
                        afterImg={spotlight.projects[0].afterImg}
                        title={spotlight.projects[0].title}
                        hint={copy.profile.dragSlider}
                      />
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <AvailabilityBadge
                      availability={spotlight.availability}
                      labels={{
                        available: copy.workerCard.available,
                        busy: copy.workerCard.busy,
                        soon: copy.workerCard.soon,
                      }}
                    />
                    <Link
                      href={`/worker/${spotlight.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      {copy.workerCard.viewProfile}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trade Icon Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {copy.sections.tradesTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {copy.sections.tradesSub}
            </p>
          </div>
          <Link
            href="/workers"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            {copy.sections.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <TradeGrid />
      </section>

      {/* Featured Workers */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {copy.sections.featuredTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {copy.sections.featuredSub}
            </p>
          </div>
          <Link
            href="/workers"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline"
          >
            {copy.sections.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredWorkers.map((worker) => (
            <WorkerCard key={worker.id} worker={worker} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-900">
          {copy.sections.howTitle}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: IdCard,
              step: '01',
              title:
                language === 'hi'
                  ? 'डिजिटल वर्कर आईडी और QR कार्ड'
                  : 'Digital Worker ID & QR Card',
              desc:
                language === 'hi'
                  ? 'हर कारीगर को KS-0001 जैसा यूनिक कोड और प्रिंट होने वाला QR पहचान कार्ड मिलता है।'
                  : 'Every worker receives a unique KS-series ID and printable QR card linked to their verified profile.',
            },
            {
              icon: ShieldCheck,
              step: '02',
              title:
                language === 'hi'
                  ? 'पहले और बाद के काम का सबूत'
                  : 'Before & After Proof of Work',
              desc:
                language === 'hi'
                  ? 'असली काम की तुलना दिखाएं और ग्राहक समीक्षाओं से तुरंत भरोसा जीतें।'
                  : 'Showcase interactive before-and-after project sliders and authentic customer reviews.',
            },
            {
              icon: CheckCircle2,
              step: '03',
              title:
                language === 'hi'
                  ? 'सीधा संपर्क, बिना बिचौलिए'
                  : 'Direct Local Jobs, Zero Middlemen',
              desc:
                language === 'hi'
                  ? 'ग्राहक काम पोस्ट करें या कारीगरों को सीधे कॉल करें; कारीगर एक टैप में आवेदन करें।'
                  : 'Customers post local jobs or call workers directly; workers apply in one tap using their Worker ID.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
