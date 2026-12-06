import type { Trade, Worker } from '@/types';

export interface WorkerFilterOptions {
  query?: string;
  trade?: Trade | 'All';
  city?: string;
  verifiedOnly?: boolean;
  availableOnly?: boolean;
}

/**
 * Filters workers by trade, city, verification, availability, and free-text query.
 *
 * @param workers Source list of workers.
 * @param options Active filter criteria; omitted fields default to unfiltered.
 * @returns Matching workers preserving input order.
 */
export function filterWorkers(
  workers: Worker[],
  options: WorkerFilterOptions
): Worker[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const trade = options.trade ?? 'All';
  const city = options.city ?? 'All';

  return workers.filter((w) => {
    if (trade !== 'All' && w.trade !== trade) return false;
    if (city !== 'All' && w.city !== city) return false;
    if (options.verifiedOnly && !w.verified) return false;
    if (options.availableOnly && w.availability !== 'Available') return false;
    if (!q) return true;
    return (
      w.name.toLowerCase().includes(q) ||
      w.id.toLowerCase().includes(q) ||
      w.trade.toLowerCase().includes(q) ||
      w.city.toLowerCase().includes(q) ||
      w.area.toLowerCase().includes(q) ||
      w.skills.some((s) => s.toLowerCase().includes(q))
    );
  });
}
