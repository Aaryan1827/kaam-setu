'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Award,
  Bookmark,
  Calendar,
  CheckSquare,
  Eye,
  Layers,
  Lock,
  MapPin,
  MessageSquarePlus,
  Phone,
  ShieldCheck,
  Square,
  Star,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useCompare } from '@/lib/compare-context';
import { can, canEditProfile } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { getTradeLabel } from '@/data/trades';
import { computeKaamScore } from '@/lib/kaamScore';
import { maskPhone } from '@/lib/format';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { IconSquareButton, PillButton, PrimaryButton } from '@/components/ui/Button';
import { WorkerIdCard } from '@/components/WorkerIdCard';
import { TradeIcon } from '@/components/TradeIcon';
import { KaamScoreBreakdown } from '@/components/KaamScoreBadge';
import { WorkerReviewsSection } from '@/components/WorkerReviewsSection';

const BeforeAfterSlider = dynamic(
  () => import('@/components/BeforeAfterSlider').then((m) => m.BeforeAfterSlider),
  {
    loading: () => (
      <div className="skeleton-shimmer aspect-[16/10] w-full rounded-2xl" />
    ),
  }
);

export function WorkerProfileClient({ id }: { id: string }) {
  const { role, setRole, currentWorkerId } = useRole();
  const { compareIds, toggleCompare } = useCompare();
  const {
    workers,
    reviews,
    kaamScores,
    addReview,
    hasHiredWorker,
    shortlistedWorkerIds,
    toggleShortlist,
    language,
  } = useStore();
  const copy = tCopy(language);

  const worker = useMemo(
    () =>
      workers.find((w) => w.id.toLowerCase() === decodeURIComponent(id).toLowerCase()),
    [workers, id]
  );

  const [showContact, setShowContact] = useState(false);

  const workerReviews = useMemo(
    () => (worker ? reviews.filter((r) => r.workerId === worker.id) : []),
    [reviews, worker]
  );

  if (!worker) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader title="Worker Not Found" backHref="/workers" />
        <div className="mx-auto max-w-xl px-4 py-12">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              No profile found for {id}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This Worker ID may have been cleared from local storage.
            </p>
            <div className="mt-6">
              <Link href="/workers">
                <PrimaryButton>Browse All Workers</PrimaryButton>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const tradeLabel = getTradeLabel(worker.trade, language);
  const avgRating =
    workerReviews.length > 0
      ? (
          workerReviews.reduce((sum, r) => sum + r.rating, 0) / workerReviews.length
        ).toFixed(1)
      : '5.0';

  const isOwner = canEditProfile(role, currentWorkerId, worker.id);
  const canShortlist = can(role, 'shortlistWorker');
  const isShortlisted = shortlistedWorkerIds.includes(worker.id);
  const isCompared = compareIds.includes(worker.id);
  const canPost = can(role, 'postJob');
  const isCustomer = can(role, 'leaveReview');
  const hiredByCustomer = hasHiredWorker(worker.id);
  const kaamScore = kaamScores[worker.id] ?? computeKaamScore(worker, reviews);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-8">
      <PageHeader
        title={`${worker.name} · ${worker.id}`}
        subtitle={`${tradeLabel} · ${worker.area}, ${worker.city}`}
        backHref="/workers"
        rightAction={
          canPost ? (
            <IconSquareButton href="/jobs/new" label={copy.nav.postJob}>
              <MessageSquarePlus className="h-5 w-5 text-blue-600" />
            </IconSquareButton>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left column: Printable QR ID Card & Contact */}
          <div className="space-y-4 lg:col-span-5">
            <WorkerIdCard
              worker={worker}
              showPhone={isOwner || (isCustomer && showContact)}
            />

            <Card className="space-y-3 p-5">
              {isOwner && (
                <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-semibold text-[#15803D]">
                  <span>{copy.profile.ownProfileBadge}</span>
                  <Link href="/dashboard" className="underline">
                    {copy.profile.manageOwnProfile}
                  </Link>
                </div>
              )}

              {isOwner || (isCustomer && showContact) ? (
                <a href={`tel:${worker.phone.replace(/\s+/g, '')}`}>
                  <PrimaryButton type="button">
                    <Phone className="h-5 w-5" />
                    {copy.profile.callWorker} · {worker.phone}
                  </PrimaryButton>
                </a>
              ) : isCustomer ? (
                <PrimaryButton type="button" onClick={() => setShowContact(true)}>
                  <Eye className="h-5 w-5" />
                  {copy.profile.showContact} · {maskPhone(worker.phone)}
                </PrimaryButton>
              ) : (
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 ks-shadow-sm ring-1 ring-slate-200/80">
                    <Lock className="h-4 w-4 text-blue-700" />
                  </span>
                  <p className="font-mono text-sm font-bold text-slate-800">
                    {maskPhone(worker.phone)}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {copy.profile.contactCustomerOnly}
                  </p>
                  <PillButton
                    type="button"
                    onClick={() => setRole('customer')}
                    className="w-full justify-center text-xs"
                  >
                    Switch to Customer view
                  </PillButton>
                </div>
              )}

              {canShortlist && (
                <div className="grid grid-cols-2 gap-2.5">
                  <PillButton
                    type="button"
                    onClick={() => toggleShortlist(worker.id)}
                    className="w-full justify-center"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        isShortlisted ? 'fill-blue-600 text-blue-600' : 'text-blue-600'
                      }`}
                    />
                    {isShortlisted
                      ? copy.workerCard.shortlisted
                      : copy.workerCard.shortlist}
                  </PillButton>
                  <PillButton
                    type="button"
                    onClick={() => toggleCompare(worker.id, copy.compare.maxToast)}
                    className={`w-full justify-center ${
                      isCompared ? 'border-blue-500 bg-sky-50 text-blue-700' : ''
                    }`}
                  >
                    {isCompared ? (
                      <CheckSquare className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500" />
                    )}
                    {isCompared ? copy.compare.added : copy.compare.btn}
                  </PillButton>
                </div>
              )}

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  Rating: {avgRating} / 5 ({workerReviews.length})
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                  <ShieldCheck className="h-4 w-4" />
                  {worker.verified ? 'ID Checked' : 'Pending Check'}
                </span>
              </div>
              <KaamScoreBreakdown score={kaamScore} />
            </Card>
          </div>

          {/* Right column: Bio & Skills, Proof of Work, Reviews */}
          <div className="space-y-6 lg:col-span-7">
            <Card className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-blue-700">
                    <Award className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {copy.profile.skills}
                    </h2>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                      <TradeIcon trade={worker.trade} className="h-3.5 w-3.5" />
                      <span>{tradeLabel}</span>
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  {worker.area}, {worker.city}
                </span>
              </div>

              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {worker.bio}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {worker.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-sky-200 bg-sky-50/70 px-3.5 py-1 text-sm font-medium text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-blue-700">
                  <Layers className="h-4 w-4" />
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  {copy.profile.beforeAfter}
                </h2>
              </div>

              {worker.projects.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">{copy.profile.noProjects}</p>
              ) : (
                <div className="mt-5 space-y-8">
                  {worker.projects.map((project) => (
                    <div key={project.id} className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {project.title}
                          </h3>
                          <p className="text-xs font-semibold text-blue-700">
                            {project.category}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                          <Calendar className="h-3.5 w-3.5" />
                          {project.date}
                        </span>
                      </div>

                      <BeforeAfterSlider
                        beforeImg={project.beforeImg}
                        afterImg={project.afterImg}
                        title={project.title}
                        hint={copy.profile.dragSlider}
                      />

                      <p className="text-sm text-slate-600">{project.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <WorkerReviewsSection
              workerId={worker.id}
              workerReviews={workerReviews}
              avgRating={avgRating}
              isCustomer={isCustomer}
              hiredByCustomer={hiredByCustomer}
              language={language}
              onAddReview={addReview}
            />
          </div>
        </div>
      </div>

      {/* Mobile Sticky Action Bar */}
      <div className="fixed inset-x-0 bottom-20 z-30 px-4 md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/95 p-2 ks-shadow-lg backdrop-blur-md">
          {isOwner || (isCustomer && showContact) ? (
            <a href={`tel:${worker.phone.replace(/\s+/g, '')}`} className="flex-1">
              <PrimaryButton type="button" className="py-2 text-sm">
                <Phone className="h-4 w-4" />
                {copy.profile.callWorker}
              </PrimaryButton>
            </a>
          ) : isCustomer ? (
            <PrimaryButton
              type="button"
              onClick={() => setShowContact(true)}
              className="flex-1 py-2 text-sm"
            >
              <Eye className="h-4 w-4" />
              {copy.profile.showContact}
            </PrimaryButton>
          ) : (
            <PillButton
              type="button"
              onClick={() => setRole('customer')}
              className="flex-1 text-xs"
            >
              <Lock className="h-3.5 w-3.5 text-blue-700" />
              Customer view
            </PillButton>
          )}

          {canShortlist && (
            <>
              <PillButton
                type="button"
                aria-label={copy.workerCard.shortlist}
                onClick={() => toggleShortlist(worker.id)}
                className="px-3"
              >
                <Bookmark
                  className={`h-4 w-4 ${
                    isShortlisted ? 'fill-blue-600 text-blue-600' : 'text-slate-600'
                  }`}
                />
              </PillButton>
              <PillButton
                type="button"
                aria-label={copy.compare.btn}
                onClick={() => toggleCompare(worker.id, copy.compare.maxToast)}
                className={`px-3 ${
                  isCompared ? 'border-blue-500 bg-sky-50 text-blue-700' : ''
                }`}
              >
                {isCompared ? (
                  <CheckSquare className="h-4 w-4 text-blue-600" />
                ) : (
                  <Square className="h-4 w-4 text-slate-600" />
                )}
              </PillButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
