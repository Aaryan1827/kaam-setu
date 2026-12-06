'use client';

import React, { useState } from 'react';
import { MessageSquareQuote, Star } from 'lucide-react';
import type { Language, Review } from '@/types';
import { tCopy } from '@/data/i18n';
import { Card } from '@/components/ui/Card';
import { PrimaryButton } from '@/components/ui/Button';

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function WorkerReviewsSection({
  workerId,
  workerReviews,
  avgRating,
  isCustomer,
  hiredByCustomer,
  language,
  onAddReview,
}: {
  workerId: string;
  workerReviews: Review[];
  avgRating: string;
  isCustomer: boolean;
  hiredByCustomer: boolean;
  language: Language;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => boolean;
}) {
  const copy = tCopy(language);
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !isCustomer || !hiredByCustomer) return;
    const ok = onAddReview({
      workerId,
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
    <Card className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-blue-700">
            <MessageSquareQuote className="h-4 w-4" />
          </span>
          <h2 className="text-xl font-bold text-slate-900">
            {copy.profile.reviews} ({workerReviews.length})
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800 ring-1 ring-amber-200/80">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          {avgRating}
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {workerReviews.map((review) => (
          <div
            key={review.id}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-blue-700">
                  {getInitials(review.author) || 'VC'}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">{review.author}</p>
                  {review.date && (
                    <p className="text-[11px] text-slate-500">{review.date}</p>
                  )}
                </div>
              </div>
              <div
                className="flex items-center gap-0.5"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-3.5 w-3.5 ${
                      idx < review.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {review.comment}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm font-bold text-slate-900">{copy.profile.addReview}</p>

        {!isCustomer ? (
          <p className="mt-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {copy.profile.reviewCustomerOnly}
          </p>
        ) : !hiredByCustomer ? (
          <p className="mt-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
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
                className="ks-input px-4 py-2.5 text-sm"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                aria-label="Rating"
                className="ks-input px-4 py-2.5 text-sm"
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
              className="ks-input w-full px-4 py-2.5 text-sm"
            />
            <PrimaryButton type="submit">
              {submitted ? 'Review Added!' : copy.profile.addReview}
            </PrimaryButton>
          </form>
        )}
      </div>
    </Card>
  );
}
