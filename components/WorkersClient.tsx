'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { IdCard, Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { can } from '@/lib/permissions';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeLabel } from '@/data/trades';
import type { Trade } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { IconSquareButton, PillButton } from '@/components/ui/Button';
import { WorkerCard } from '@/components/WorkerCard';

export function WorkersClient() {
  const searchParams = useSearchParams();
  const initialTrade = searchParams.get('trade') as Trade | null;

  const { role, currentWorkerId } = useRole();
  const { workers, language } = useStore();
  const copy = tCopy(language);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<Trade | 'All'>(
    initialTrade && TRADES.some((t) => t.id === initialTrade)
      ? initialTrade
      : 'All'
  );
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const filteredWorkers = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return workers.filter((w) => {
      if (selectedTrade !== 'All' && w.trade !== selectedTrade) return false;
      if (selectedCity !== 'All' && w.city !== selectedCity) return false;
      if (verifiedOnly && !w.verified) return false;
      if (availableOnly && w.availability !== 'Available') return false;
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
  }, [
    workers,
    debouncedQuery,
    selectedTrade,
    selectedCity,
    verifiedOnly,
    availableOnly,
  ]);

  const resetFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setSelectedTrade('All');
    setSelectedCity('All');
    setVerifiedOnly(false);
    setAvailableOnly(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={copy.nav.workers}
        subtitle={`${filteredWorkers.length} ${copy.nav.workers.toLowerCase()}`}
        backHref="/"
        rightAction={
          can(role, 'createWorkerProfile') ? (
            <IconSquareButton
              href={currentWorkerId ? `/worker/${currentWorkerId}` : '/onboard'}
              label={currentWorkerId ? copy.nav.myProfile : copy.nav.onboard}
            >
              <IdCard className="h-5 w-5 text-blue-600" />
            </IconSquareButton>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Search Input + Mobile Quick Chips */}
        <div className="mb-6 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.filters.searchPlaceholder}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pr-11 pl-12 text-base text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-sky-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDebouncedQuery('');
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Mobile horizontal trade chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
            <Chip
              selected={selectedTrade === 'All'}
              onClick={() => setSelectedTrade('All')}
            >
              {copy.filters.allTrades}
            </Chip>
            {TRADES.map((t) => (
              <Chip
                key={t.id}
                selected={selectedTrade === t.id}
                onClick={() => setSelectedTrade(t.id)}
              >
                {getTradeLabel(t.id, language)}
              </Chip>
            ))}
          </div>
        </div>

        {/* Desktop 12-col Grid: Sidebar + Results */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:col-span-3 lg:block">
            <Card className="sticky top-24 space-y-6 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <SlidersHorizontal className="h-4 w-4 text-blue-600" />
                  Filters
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  {copy.filters.reset}
                </button>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Trade
                </p>
                <div className="flex flex-wrap gap-2">
                  <Chip
                    selected={selectedTrade === 'All'}
                    onClick={() => setSelectedTrade('All')}
                  >
                    {copy.filters.allTrades}
                  </Chip>
                  {TRADES.map((t) => (
                    <Chip
                      key={t.id}
                      selected={selectedTrade === t.id}
                      onClick={() => setSelectedTrade(t.id)}
                    >
                      {getTradeLabel(t.id, language)}
                    </Chip>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  City
                </p>
                <div className="flex flex-wrap gap-2">
                  <Chip
                    selected={selectedCity === 'All'}
                    onClick={() => setSelectedCity('All')}
                  >
                    {copy.filters.allCities}
                  </Chip>
                  {CITIES.map((city) => (
                    <Chip
                      key={city}
                      selected={selectedCity === city}
                      onClick={() => setSelectedCity(city)}
                    >
                      {city}
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                    {copy.filters.verifiedOnly}
                  </span>
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <span>{copy.filters.availableOnly}</span>
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                </label>
              </div>
            </Card>
          </aside>

          {/* Results Grid */}
          <div className="lg:col-span-9">
            {/* Mobile City & Toggle row */}
            <div className="mb-4 flex flex-wrap items-center gap-2 lg:hidden">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Filter by city"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm outline-none"
              >
                <option value="All">{copy.filters.allCities}</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <Chip
                selected={verifiedOnly}
                onClick={() => setVerifiedOnly((v) => !v)}
              >
                {copy.filters.verifiedOnly}
              </Chip>
              <Chip
                selected={availableOnly}
                onClick={() => setAvailableOnly((v) => !v)}
              >
                {copy.filters.availableOnly}
              </Chip>
            </div>

            {filteredWorkers.length === 0 ? (
              <Card className="p-10 text-center">
                <p className="text-lg font-bold text-slate-900">
                  No matching workers found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try clearing one of the filters or search by another city.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <PillButton onClick={resetFilters}>
                    {copy.filters.reset}
                  </PillButton>
                  <Link href="/onboard">
                    <PillButton variant="primary">
                      {copy.nav.onboard}
                    </PillButton>
                  </Link>
                </div>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredWorkers.map((worker) => (
                  <WorkerCard key={worker.id} worker={worker} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
