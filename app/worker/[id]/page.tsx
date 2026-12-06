'use client';

import React, { Suspense, use, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Calendar,
  CheckSquare,
  Eye,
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
import { BeforeAfterSlider } from '@/components/BeforeAfterSlider';
import { TradeIcon } from '@/components/TradeIcon';
import { KaamScoreBreakdown } from '@/components/KaamScoreBadge';

function WorkerProfileInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { role, currentWorkerId } = useRole();
  const { compareIds, toggleCompare } = useCompare();
  const {
    workers,
    reviews,
    addReview,
    hasHiredWorker,
    shortlistedWorkerIds,
    toggleShortlist,
    language,
  } = useStore();
  const copy = tCopy(language);

  const worker = workers.find(
    (w) => w.id.toLowerCase() === decodeURIComponent(id).toLowerCase()
  );

  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showContact, setShowContact] = useState(false);

  if (!worker) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader title="Worker Not Found" backHref="/workers" />
        <div className="mx-auto max-w-xl px-4 py-12">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              No profile found for {id}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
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
  const workerReviews = reviews.filter((r) => r.workerId === worker.id);
  const avgRating =
    workerReviews.length > 0
      ? (
          workerReviews.reduce((sum, r) => sum + r.rating, 0) /
          workerReviews.length
        ).toFixed(1)
      : '5.0';

  const isOwner = canEditProfile(role, currentWorkerId, worker.id);
  const canShortlist = can(role, 'shortlistWorker');
  const isShortlisted = shortlistedWorkerIds.includes(worker.id);
  const isCompared = compareIds.includes(worker.id);
  const canPost = can(role, 'postJob');
  const isCustomer = can(role, 'leaveReview');
  const hiredByCustomer = hasHiredWorker(worker.id);
  const kaamScore = computeKaamScore(worker, reviews);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !isCustomer || !hiredByCustomer) return;
    const ok = addReview({
      workerId: worker.id,
      rating,
      author: author.trim() || 'Verified Customer',
      comment: comment.trim(),
    });
    if (!ok) return;
    setAuthor('');
    setComment('');
    setRating(5);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50">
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
          {/* Left column: Printable QR ID Card & Direct Contact */}
          <div className="space-y-4 lg:col-span-5">
            <WorkerIdCard
              worker={worker}
              showPhone={isOwner || (isCustomer && showContact)}
            />

            <Card className="space-y-3 p-5">
              {isOwner && (
                <div className="flex items-center justify-between rounded-2xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-semibold text-[#16A34A]">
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
                <PrimaryButton
                  type="button"
                  onClick={() => setShowContact(true)}
                >
                  <Eye className="h-5 w-5" />
                  {copy.profile.showContact} · {maskPhone(worker.phone)}
                </PrimaryButton>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs text-slate-600">
                  <p className="font-mono font-semibold text-slate-800">
                    {maskPhone(worker.phone)}
                  </p>
                  <p className="mt-1">{copy.profile.contactCustomerOnly}</p>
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
                      <Square className="h-4 w-4 text-slate-400" />
                    )}
                    {isCompared ? copy.compare.added : copy.compare.btn}
                  </PillButton>
                </div>
              )}
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  Rating: {avgRating} / 5 ({workerReviews.length})
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                  <ShieldCheck className="h-4 w-4" />
                  {worker.verified ? 'ID Checked' : 'Pending Check'}
                </span>
              </div>
              <KaamScoreBreakdown score={kaamScore} />
            </Card>
          </div>

          {/* Right column: Bio, Skills, Before/After Portfolio, Reviews */}
          <div className="space-y-6 lg:col-span-7">
            <Card className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                  <TradeIcon trade={worker.trade} className="h-4 w-4" />
                  <span>{tradeLabel}</span>
                </div>
                <span className="flex items-center gap-1 text-sm text-slate-500">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {worker.area}, {worker.city}
                </span>
              </div>

              <p className="mt-3 text-base leading-relaxed text-slate-700">
                {worker.bio}
              </p>

              <div className="mt-5">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  {copy.profile.skills}
                </p>
                <div className="flex flex-wrap gap-2">
                  {worker.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-sky-200 bg-sky-50/70 px-3.5 py-1 text-sm font-medium text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            {/* Before & After Portfolio */}
            <Card className="p-6">
              <h2 className="text-xl font-bold text-slate-900">
                {copy.profile.beforeAfter}
              </h2>

              {worker.projects.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  {copy.profile.noProjects}
                </p>
              ) : (
                <div className="mt-5 space-y-8">
                  {worker.projects.map((project) => (
                    <div key={project.id} className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {project.title}
                          </h3>
                          <p className="text-xs font-medium text-blue-600">
                            {project.category}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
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

                      <p className="text-sm text-slate-600">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Customer Reviews */}
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">
                  {copy.profile.reviews} ({workerReviews.length})
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {avgRating}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {workerReviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-900">
                        {review.author}
                      </p>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>

              {/* Leave a Review Section (Customer + Hired only) */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-sm font-bold text-slate-900">
                  {copy.profile.addReview}
                </p>

                {!isCustomer ? (
                  <p className="mt-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    {copy.profile.reviewCustomerOnly}
                  </p>
                ) : !hiredByCustomer ? (
                  <p className="mt-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-800">
                    {copy.profile.reviewHireRequired}
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="mt-3 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="Your name (e.g. Priya Sharma)"
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                      />
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        aria-label="Rating"
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                      >
                        <option value={5}>5 Stars — Excellent</option>
                        <option value={4}>4 Stars — Good</option>
                        <option value={3}>3 Stars — Average</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share how the work quality and punctuality were..."
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                    />
                    <PrimaryButton type="submit">
                      {submitted ? 'Review Added!' : copy.profile.addReview}
                    </PrimaryButton>
                  </form>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkerProfilePage({
  params,
}: PageProps<'/worker/[id]'>) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl p-6">
          <div className="skeleton-shimmer h-64 rounded-3xl" />
        </div>
      }
    >
      <WorkerProfileInner params={params} />
    </Suspense>
  );
}
