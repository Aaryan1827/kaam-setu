import type { Review, Worker } from '@/types';

export type KaamScoreTier = 'Rising' | 'Trusted' | 'Expert';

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

export function computeKaamScore(
  worker: Worker,
  reviews: Review[] = []
): KaamScoreResult {
  const verifiedJobsCount = Math.max(0, worker.verifiedJobsCount ?? 0);
  const verifiedJobs = Math.min(verifiedJobsCount, 10) * 4;

  const confirmedReviews = reviews.filter(
    (r) => r.workerId === worker.id && r.confirmed !== false
  );
  const avgRating =
    confirmedReviews.length > 0
      ? confirmedReviews.reduce((sum, r) => sum + r.rating, 0) /
        confirmedReviews.length
      : 0;
  const rating = confirmedReviews.length > 0 ? Math.round((avgRating / 5) * 25) : 0;

  const experienceYears = Math.max(0, worker.experienceYears ?? 0);
  const experience = Math.round((Math.min(experienceYears, 15) / 15) * 15);

  let completeness = 0;
  if (worker.photo?.trim()) completeness += 2;
  if ((worker.skills?.length ?? 0) >= 3) completeness += 2;
  if ((worker.projects?.length ?? 0) >= 1) completeness += 2;
  if (worker.city?.trim()) completeness += 2;
  if (worker.phone?.trim()) completeness += 2;

  const idVerified = worker.verified ? 10 : 0;

  const total = Math.min(
    100,
    Math.max(0, verifiedJobs + rating + experience + completeness + idVerified)
  );

  const tier: KaamScoreTier =
    total >= 70 ? 'Expert' : total >= 40 ? 'Trusted' : 'Rising';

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
