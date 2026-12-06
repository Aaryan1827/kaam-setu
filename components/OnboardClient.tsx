'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  IdCard,
  Sparkles,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeLabel, getTradeMeta } from '@/data/trades';
import { computeKaamScore } from '@/lib/kaamScore';
import type { Trade, Worker } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { TradeIcon } from '@/components/TradeIcon';
import { RoleGate } from '@/components/RoleGate';
import { WorkerIdCard } from '@/components/WorkerIdCard';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';
import type { ExtractedProfile } from '@/components/VoiceCaptureCard';

const VoiceCaptureCard = dynamic(
  () => import('@/components/VoiceCaptureCard').then((m) => m.VoiceCaptureCard),
  {
    ssr: false,
    loading: () => (
      <div className="skeleton-shimmer h-80 w-full rounded-3xl" />
    ),
  }
);

function OnboardContent() {
  const { currentWorkerId } = useRole();
  const { addWorker, workers, language } = useStore();
  const copy = tCopy(language);

  const [showConfirmForm, setShowConfirmForm] = useState(false);
  const [createdWorker, setCreatedWorker] = useState<Worker | null>(null);

  const [name, setName] = useState('');
  const [nameLocal, setNameLocal] = useState('');
  const [trade, setTrade] = useState<Trade>('Mason');
  const [city, setCity] = useState<string>(CITIES[0]);
  const [area, setArea] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [phone, setPhone] = useState('+91 98');
  const [dailyRate, setDailyRate] = useState('₹850 / day');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'Vitrified Tiling',
    'Waterproofing',
  ]);
  const [customSkill, setCustomSkill] = useState('');
  const [bio, setBio] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const tradeMeta = getTradeMeta(trade);
  const previewId = `KS-${String(workers.length + 1).padStart(4, '0')}`;

  const handleExtracted = (data: ExtractedProfile) => {
    if (data.name) setName(data.name);
    if (data.nameLocal) setNameLocal(data.nameLocal);
    if (data.trade) setTrade(data.trade);
    if (data.city) setCity(data.city);
    if (typeof data.experienceYears === 'number') {
      setExperienceYears(data.experienceYears);
    }
    if (data.skills && data.skills.length > 0) {
      setSelectedSkills(data.skills);
    }
    setShowConfirmForm(true);
  };

  const handleTradeChange = (nextTrade: Trade) => {
    setTrade(nextTrade);
    const meta = getTradeMeta(nextTrade);
    setSelectedSkills(meta.suggestedSkills.slice(0, 2));
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const s = customSkill.trim();
    if (!s || selectedSkills.includes(s)) return;
    setSelectedSkills((prev) => [...prev, s].slice(0, 6));
    setCustomSkill('');
  };

  const handleAiBio = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'bio',
          trade,
          city,
          experienceYears,
          skills: selectedSkills,
          draft: bio,
          language,
        }),
      });
      const data = await res.json();
      if (data?.text) {
        setBio(data.text);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const photoIndex = (workers.length % 15) + 1;
    const avatarPath = `/avatars/ks-${String(photoIndex).padStart(4, '0')}.svg`;
    const displayName = nameLocal.trim()
      ? `${name.trim()} (${nameLocal.trim()})`
      : name.trim();

    const created = addWorker({
      name: displayName,
      trade,
      skills:
        selectedSkills.length > 0
          ? selectedSkills
          : tradeMeta.suggestedSkills.slice(0, 2),
      experienceYears: Number(experienceYears) || 0,
      city: city.trim() || CITIES[0],
      area: area.trim() || 'City Center',
      availability: 'Available',
      verified: false,
      phone: phone.trim() || '+91 98000 00000',
      bio:
        bio.trim() ||
        `Experienced ${trade.toLowerCase()} in ${city} with ${experienceYears} years of reliable residential work.`,
      photo: avatarPath,
      dailyRate: dailyRate.trim() || '₹850 / day',
      verifiedJobsCount: 0,
      projects: [],
    });

    if (created) {
      setCreatedWorker(created);
    }
  };

  if (createdWorker) {
    const initialScore = computeKaamScore(createdWorker, []);
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader
          title={copy.onboard.createdTitle}
          subtitle={createdWorker.id}
          backHref="/dashboard"
        />
        <div className="mx-auto max-w-xl space-y-5 px-4 py-8">
          <Card className="space-y-4 p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-[#16A34A]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              {copy.onboard.createdTitle}
            </h2>
            <p className="text-sm text-slate-600">
              {copy.onboard.createdSubtitle}
            </p>
            <div className="flex justify-center">
              <KaamScoreBadge score={initialScore} />
            </div>
          </Card>

          <WorkerIdCard worker={createdWorker} />

          <Link href={`/worker/${createdWorker.id}`} className="block">
            <PrimaryButton type="button">
              <span>{copy.onboard.viewFullProfile}</span>
              <ArrowRight className="h-5 w-5" />
            </PrimaryButton>
          </Link>
        </div>
      </div>
    );
  }

  if (currentWorkerId) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PageHeader title={copy.nav.onboard} backHref="/dashboard" />
        <div className="mx-auto max-w-xl px-4 py-12">
          <Card className="space-y-4 p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-blue-600">
              <IdCard className="h-6 w-6" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              {copy.onboard.alreadyOwnedTitle}
            </h2>
            <p className="text-sm text-slate-600">
              {copy.onboard.alreadyOwnedDesc} ({currentWorkerId})
            </p>
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
              <Link href={`/worker/${currentWorkerId}`}>
                <PrimaryButton type="button">
                  {copy.onboard.goToMyProfile}
                </PrimaryButton>
              </Link>
              <Link href="/dashboard">
                <PillButton type="button" className="w-full justify-center py-3.5">
                  {copy.onboard.goToDashboard}
                </PillButton>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={copy.onboard.voiceTitle}
        subtitle={`ID: ${previewId}`}
        backHref="/"
      />

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
        <VoiceCaptureCard
          language={language}
          showConfirmForm={showConfirmForm}
          onShowManual={() => setShowConfirmForm(true)}
          onExtracted={handleExtracted}
        />

        {showConfirmForm && (
          <Card className="p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm font-semibold text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{copy.onboard.checkDetails}</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="worker-name"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Full Name
                  </label>
                  <input
                    id="worker-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rakesh Vishwakarma"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="worker-name-local"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    {copy.onboard.nameLocalLabel}
                  </label>
                  <input
                    id="worker-name-local"
                    value={nameLocal}
                    onChange={(e) => setNameLocal(e.target.value)}
                    placeholder="e.g. राकेश विश्वकर्मा"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Primary Trade (Hunar)
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {TRADES.map((t) => {
                    const selected = trade === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTradeChange(t.id)}
                        className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-blue-500 bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <TradeIcon trade={t.id} className="h-5 w-5 shrink-0" />
                        <div>
                          <p className="text-sm font-bold">
                            {getTradeLabel(t.id, language)}
                          </p>
                          <p
                            className={`text-xs ${
                              selected ? 'text-sky-100' : 'text-slate-500'
                            }`}
                          >
                            {t.labelEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label
                    htmlFor="worker-city"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    City
                  </label>
                  <input
                    id="worker-city"
                    list="city-suggestions"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-base outline-none focus:border-blue-500"
                  />
                  <datalist id="city-suggestions">
                    {CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="worker-area"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Area / Locality
                  </label>
                  <input
                    id="worker-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Mansarovar"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="worker-exp"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Exp (Yrs)
                  </label>
                  <input
                    id="worker-exp"
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="worker-phone"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="worker-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98110 22334"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="worker-rate"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Typical Daily Rate (Optional)
                  </label>
                  <input
                    id="worker-rate"
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    placeholder="₹850 / day"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Skills
                </label>
                <div className="flex flex-wrap gap-2">
                  {Array.from(
                    new Set([...tradeMeta.suggestedSkills, ...selectedSkills])
                  ).map((skill) => {
                    const active = selectedSkills.includes(skill);
                    return (
                      <Chip
                        key={skill}
                        selected={active}
                        onClick={() => toggleSkill(skill)}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {skill}
                      </Chip>
                    );
                  })}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    placeholder="Add custom skill..."
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                  <PillButton type="button" onClick={addCustomSkill}>
                    Add
                  </PillButton>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="worker-bio"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Short Bio (Shown on Profile)
                  </label>
                  <PillButton
                    type="button"
                    onClick={handleAiBio}
                    disabled={aiLoading}
                    className="px-3 py-1.5 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                    {aiLoading ? 'Generating...' : 'AI Bio Assistant'}
                  </PillButton>
                </div>
                <textarea
                  id="worker-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write a short introduction or click AI Bio Assistant..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
                />
              </div>

              <PrimaryButton type="submit">
                <IdCard className="h-5 w-5" />
                Generate My Worker ID & QR Card
              </PrimaryButton>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}

export function OnboardClient() {
  return (
    <RoleGate allowedRole="worker" redirectTo="/dashboard">
      <OnboardContent />
    </RoleGate>
  );
}
