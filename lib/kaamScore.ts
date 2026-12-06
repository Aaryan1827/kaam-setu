import type { Review, Worker } from '@/types';

export type KaamScoreTier = 'Rising' | 'Trusted' | 'Expert';

export const KAAM_SCORE_WEIGHTS = {
  VERIFIED_JOBS_MAX: 40,
  VERIFIED_JOB_POINTS: 4,
  MAX_VERIFIED_JOBS: 10,
  RATING_MAX: 25,
  MAX_RATING: 5,
  EXPERIENCE_MAX: 15,
  MAX_EXPERIENCE_YEARS: 15,
  COMPLETENESS_MAX: 10,
  COMPLETENESS_ITEM_POINTS: 2,
  MIN_SKILLS_FOR_COMPLETENESS: 3,
  ID_VERIFIED_MAX: 10,
} as const;

export const KAAM_SCORE_TIERS = {
  EXPERT_MIN: 70,
  TRUSTED_MIN: 40,
} as const;

export interface KaamScoreResult {
  total: number;
  breakdown: {
    verifiedJobs: number; // max 40
    rating: number; // max 25
    experience: number; // max 15
    completeness: number; // max 10
    idVerified: number; // max 10
  };
  tier: KaamScoreTier;
}

/**
 * Computes a worker's KaamScore (0–100) and trust tier from profile signals and confirmed reviews.
 *
 * @param worker Worker profile to evaluate.
 * @param reviews All reviews; only confirmed reviews matching `worker.id` contribute to `rating`.
 * @returns Total score (clamped 0–100), 5-factor breakdown, and tier (`Rising`, `Trusted`, `Expert`).
 */
export function computeKaamScore(
  worker: Worker,
  reviews: Review[] = []
): KaamScoreResult {
  const verifiedJobsCount = Math.max(0, worker.verifiedJobsCount ?? 0);
  const verifiedJobs =
    Math.min(verifiedJobsCount, KAAM_SCORE_WEIGHTS.MAX_VERIFIED_JOBS) *
    KAAM_SCORE_WEIGHTS.VERIFIED_JOB_POINTS;

  // Unconfirmed reviews are excluded so unverified feedback cannot inflate trust scores
  const confirmedReviews = reviews.filter(
    (r) => r.workerId === worker.id && r.confirmed !== false
  );
  const avgRating =
    confirmedReviews.length > 0
      ? confirmedReviews.reduce((sum, r) => sum + r.rating, 0) / confirmedReviews.length
      : 0;
  const rating =
    confirmedReviews.length > 0
      ? Math.round(
          (avgRating / KAAM_SCORE_WEIGHTS.MAX_RATING) * KAAM_SCORE_WEIGHTS.RATING_MAX
        )
      : 0;

  const experienceYears = Math.max(0, worker.experienceYears ?? 0);
  const experience = Math.round(
    (Math.min(experienceYears, KAAM_SCORE_WEIGHTS.MAX_EXPERIENCE_YEARS) /
      KAAM_SCORE_WEIGHTS.MAX_EXPERIENCE_YEARS) *
      KAAM_SCORE_WEIGHTS.EXPERIENCE_MAX
  );

  let completeness = 0;
  if (worker.photo?.trim()) completeness += KAAM_SCORE_WEIGHTS.COMPLETENESS_ITEM_POINTS;
  if ((worker.skills?.length ?? 0) >= KAAM_SCORE_WEIGHTS.MIN_SKILLS_FOR_COMPLETENESS) {
    completeness += KAAM_SCORE_WEIGHTS.COMPLETENESS_ITEM_POINTS;
  }
  if ((worker.projects?.length ?? 0) >= 1) {
    completeness += KAAM_SCORE_WEIGHTS.COMPLETENESS_ITEM_POINTS;
  }
  if (worker.city?.trim()) completeness += KAAM_SCORE_WEIGHTS.COMPLETENESS_ITEM_POINTS;
  if (worker.phone?.trim()) completeness += KAAM_SCORE_WEIGHTS.COMPLETENESS_ITEM_POINTS;

  const idVerified = worker.verified ? KAAM_SCORE_WEIGHTS.ID_VERIFIED_MAX : 0;

  const total = Math.min(
    100,
    Math.max(0, verifiedJobs + rating + experience + completeness + idVerified)
  );

  const tier: KaamScoreTier =
    total >= KAAM_SCORE_TIERS.EXPERT_MIN
      ? 'Expert'
      : total >= KAAM_SCORE_TIERS.TRUSTED_MIN
        ? 'Trusted'
        : 'Rising';

  return {
    total,
    breakdown: {
      verifiedJobs,
      rating,
      experience,
      completeness,
      idVerified,
    },
    tier,
  };
}
