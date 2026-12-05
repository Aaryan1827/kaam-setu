'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Sparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import { CITIES, TRADES, getTradeLabel } from '@/data/trades';
import type { Trade } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { TradeIcon } from '@/components/TradeIcon';
import { RoleGate } from '@/components/RoleGate';

function NewJobContent() {
  const router = useRouter();
  const { addJob, customerName, language } = useStore();

  const [title, setTitle] = useState('');
  const [trade, setTrade] = useState<Trade>('Electrician');
  const [city, setCity] = useState<string>(CITIES[0]);
  const [area, setArea] = useState('');
  const [budget, setBudget] = useState('₹4,500');
  const [duration, setDuration] = useState('2 days');
  const [postedBy, setPostedBy] = useState(customerName);
  const [description, setDescription] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const handleAiPolish = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'job',
          trade,
          city,
          draft: description || title,
          language,
        }),
      });
      const data = await res.json();
      if (data?.text) {
        setDescription(data.text);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addJob({
      title: title.trim(),
      trade,
      city,
      area: area.trim() || undefined,
      budget: budget.trim() || '₹3,000',
      duration: duration.trim() || '2 days',
      description: description.trim(),
      postedBy: postedBy.trim() || 'Homeowner',
    });
    router.push('/jobs');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="Post a New Job"
        subtitle="Connect directly with verified local tradespeople"
        backHref="/jobs"
      />

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Select Trade Required
              </label>
              <div className="flex flex-wrap gap-2">
                {TRADES.map((t) => (
                  <Chip
                    key={t.id}
                    selected={trade === t.id}
                    onClick={() => setTrade(t.id)}
                  >
                    <TradeIcon trade={t.id} className="h-4 w-4" />
                    {getTradeLabel(t.id, language)}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="job-title"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                Job Title
              </label>
              <input
                id="job-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Install 12-way MCB box & inverter backup line"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="job-city"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  City
                </label>
                <select
                  id="job-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="job-area"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Locality / Area
                </label>
                <input
                  id="job-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Vaishali Nagar"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="job-budget"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Estimated Budget
                </label>
                <input
                  id="job-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="₹4,500"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label
                  htmlFor="job-duration"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Duration
                </label>
                <input
                  id="job-duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="2 days"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label
                  htmlFor="job-postedby"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Your Name
                </label>
                <input
                  id="job-postedby"
                  value={postedBy}
                  onChange={(e) => setPostedBy(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="job-desc"
                  className="text-sm font-semibold text-slate-800"
                >
                  Work Scope & Details
                </label>
                <PillButton
                  type="button"
                  onClick={handleAiPolish}
                  disabled={aiLoading}
                  className="px-3 py-1.5 text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  {aiLoading ? 'Writing...' : 'AI Scope Helper'}
                </PillButton>
              </div>
              <textarea
                id="job-desc"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the work clearly, or type a few words and click AI Scope Helper..."
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
              />
            </div>

            <PrimaryButton type="submit">
              <Briefcase className="h-5 w-5" />
              Publish Job to Local Board
            </PrimaryButton>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function NewJobPage() {
  return (
    <RoleGate allowedRole="customer" redirectTo="/dashboard">
      <NewJobContent />
    </RoleGate>
  );
}
