'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Hammer,
  IdCard,
  MapPin,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeLabel } from '@/data/trades';
import { computeKaamScore } from '@/lib/kaamScore';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import {
  AvailabilityBadge,
  VerifiedBadge,
  WorkerIdBadge,
} from '@/components/ui/Badges';
import { TradeGrid } from '@/components/TradeGrid';
import { WorkerCard } from '@/components/WorkerCard';

const QrCodeBox = dynamic(
  () => import('@/components/QrCodeBox').then((m) => m.QrCodeBox),
  {
    ssr: false,
    loading: () => <div className="skeleton-shimmer h-[56px] w-[56px] rounded-xl" />,
  }
);

const BeforeAfterSlider = dynamic(
  () => import('@/components/BeforeAfterSlider').then((m) => m.BeforeAfterSlider),
  {
    loading: () => (
      <div className="skeleton-shimmer aspect-[16/10] w-full rounded-2xl" />
    ),
  }
);

function renderHeroTitle(title: string) {
  const target = 'Proof of Work';
  const idx = title.indexOf(target);
  if (idx === -1) {
    return title;
  }
  const before = title.slice(0, idx);
  const after = title.slice(idx + target.length);
  return (
    <>
      {before}
      <span className="bg-gradient-to-r from-[#1D4ED8] to-[#15803D] bg-clip-text text-transparent">
        {target}
      </span>
      {after}
    </>
  );
}

export function HomeClient() {
  const { currentWorkerId } = useRole();
  const { workers, jobs, reviews, kaamScores, language } = useStore();
  const copy = tCopy(language);
  const featuredWorkers = useMemo(() => workers.slice(0, 6), [workers]);
  const spotlight = workers[0];
  const spotlightScore = spotlight
    ? (kaamScores[spotlight.id] ?? computeKaamScore(spotlight, reviews))
    : null;

  const statItems = [
    {
      value: `${workers.length}`,
      label: copy.stats.workers,
      icon: Users,
      iconBg: 'bg-sky-50 text-blue-700',
    },
    {
      value: `${TRADES.length}`,
      label: copy.stats.trades,
      icon: Hammer,
      iconBg: 'bg-green-50 text-[#15803D]',
    },
    {
      value: `${CITIES.length}`,
      label: copy.stats.cities,
      icon: MapPin,
      iconBg: 'bg-amber-50 text-amber-700',
    },
    {
      value: `${jobs.length}`,
      label: copy.stats.jobs,
      icon: Briefcase,
      iconBg: 'bg-violet-50 text-violet-700',
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero with blurred sky/green blobs & fading dot-grid */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-sky-50/80 via-white to-white">
        <div
          aria-hidden="true"
          className="ks-dot-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 -right-24 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left hero copy */}
            <div className="ks-fade-up ks-stagger-1 space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/95 px-4 py-1.5 text-xs font-semibold text-blue-700 ks-shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                {copy.hero.badge}
              </div>

              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                {renderHeroTitle(copy.hero.title)}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {copy.hero.subtitle}
              </p>

              <div className="space-y-2.5">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {/* Primary Voice CTA */}
                  <Link
                    href={currentWorkerId ? `/worker/${currentWorkerId}` : '/onboard'}
                    className="sm:w-auto"
                  >
                    <PrimaryButton fullWidth className="sm:w-auto sm:px-6">
                      <span className="relative flex h-6 w-6 items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/40" />
                        <Mic className="relative h-4 w-4" />
                      </span>
                      <span>
                        {currentWorkerId
                          ? copy.nav.myProfile
                          : language === 'en'
                            ? 'Create your ID by speaking'
                            : copy.onboard.voiceTitle}
                      </span>
                    </PrimaryButton>
                  </Link>

                  {/* Secondary solid button */}
                  <Link href="/workers" className="sm:w-auto">
                    <button
                      type="button"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white ks-shadow-sm transition-all duration-150 hover:bg-slate-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 focus-visible:ring-offset-2 sm:w-auto cursor-pointer"
                    >
                      <Search className="h-4 w-4" />
                      {copy.hero.ctaFind}
                    </button>
                  </Link>

                  {/* Tertiary outline button */}
                  <Link href="/jobs/new" className="sm:w-auto">
                    <PillButton variant="secondary" className="w-full px-5 sm:w-auto">
                      <Briefcase className="h-4 w-4 text-blue-700" />
                      {copy.hero.ctaPostJob}
                    </PillButton>
                  </Link>
                </div>

                <p className="text-xs font-medium text-slate-600">
                  {copy.onboard.voicePrompt} · {copy.tagline}
                </p>
              </div>

              {/* Coloured Stat Tiles */}
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {statItems.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Card
                      key={stat.label}
                      interactive
                      className="flex flex-col justify-between p-4"
                    >
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${stat.iconBg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="mt-3">
                        <p className="text-3xl leading-none font-extrabold tracking-tight text-slate-900">
                          {stat.value}
                        </p>
                        <p className="mt-1.5 text-xs font-medium text-slate-600">
                          {stat.label}
                        </p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Right spotlight: Gradient border + shadow-lg + floating corner chips */}
            {spotlight && (
              <div className="ks-fade-up ks-stagger-2 relative lg:col-span-5">
                {spotlightScore && (
                  <div className="ks-float absolute -top-3.5 left-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-white px-3.5 py-1.5 text-xs font-bold text-[#15803D] ks-shadow-md">
                    <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" />
                    <span>
                      {copy.kaamScore.label} {spotlightScore.total} ·{' '}
                      {copy.kaamScore.tiers[spotlightScore.tier]}
                    </span>
                  </div>
                )}

                {spotlight.verified && (
                  <div
                    className="ks-float absolute -right-2 -bottom-3 z-10 inline-flex items-center gap-1 rounded-full border border-green-200 bg-[#16A34A] px-3.5 py-1.5 text-xs font-bold text-white ks-shadow-md sm:-right-3"
                    style={{ animationDelay: '1.2s' }}
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    <span>✓ {copy.workerCard.verified}</span>
                  </div>
                )}

                <div className="rounded-[calc(var(--radius-card)+2px)] bg-gradient-to-br from-[#2563EB]/45 via-[#38BDF8]/40 to-[#16A34A]/45 p-[1.5px] ks-shadow-lg">
                  <Card className="overflow-hidden border-0 p-5 shadow-none sm:p-6">
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-3">
                        <Image
                          src={spotlight.photo}
                          alt={spotlight.name}
                          width={56}
                          height={56}
                          unoptimized
                          className="h-14 w-14 rounded-2xl border border-slate-200/80 bg-sky-50 object-cover ring-2 ring-[#16A34A] ring-offset-2"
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
                          <p className="text-xs font-medium text-slate-600">
                            {getTradeLabel(spotlight.trade, language)} ·{' '}
                            {spotlight.area}, {spotlight.city}
                          </p>
                        </div>
                      </div>

                      <div className="hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-1.5 sm:block">
                        <QrCodeBox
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
                        className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                      >
                        {copy.workerCard.viewProfile}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 1: Trade Icon Grid (White background) */}
      <section className="bg-white py-16">
        <div className="ks-fade-up ks-stagger-2 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-blue-700 uppercase">
                {copy.stats.trades}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {copy.sections.tradesTitle}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{copy.sections.tradesSub}</p>
            </div>
            <Link
              href="/workers"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
            >
              {copy.sections.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <TradeGrid />
        </div>
      </section>

      {/* Section 2: Featured Workers (Slate-50 background) */}
      <section className="border-y border-slate-200/70 bg-slate-50 py-16">
        <div className="ks-fade-up ks-stagger-3 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-blue-700 uppercase">
                {copy.nav.workers}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {copy.sections.featuredTitle}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {copy.sections.featuredSub}
              </p>
            </div>
            <Link
              href="/workers"
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
            >
              {copy.sections.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredWorkers.map((worker) => (
              <WorkerCard key={worker.id} worker={worker} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: How It Works (Sky-50 tint background) */}
      <section className="bg-sky-50/70 py-16">
        <div className="ks-fade-up ks-stagger-4 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-widest text-blue-700 uppercase">
              {copy.brand}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {copy.sections.howTitle}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: IdCard,
                step: '01',
                title: copy.sections.howSteps[0].title,
                desc: copy.sections.howSteps[0].desc,
              },
              {
                icon: ShieldCheck,
                step: '02',
                title: copy.sections.howSteps[1].title,
                desc: copy.sections.howSteps[1].desc,
              },
              {
                icon: CheckCircle2,
                step: '03',
                title: copy.sections.howSteps[2].title,
                desc: copy.sections.howSteps[2].desc,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} interactive className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-blue-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-500">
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
        </div>
      </section>
    </div>
  );
}
