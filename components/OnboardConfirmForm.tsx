'use client';

import React, { useState } from 'react';
import { AlertCircle, Check, IdCard, Sparkles } from 'lucide-react';
import type { Language, Trade } from '@/types';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeLabel, getTradeMeta } from '@/data/trades';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { TradeIcon } from '@/components/TradeIcon';

export interface OnboardFormValues {
  name: string;
  nameLocal: string;
  trade: Trade;
  city: string;
  area: string;
  experienceYears: number;
  phone: string;
  dailyRate: string;
  skills: string[];
  bio: string;
}

export function OnboardConfirmForm({
  language,
  values,
  onChange,
  onSubmit,
}: {
  language: Language;
  values: OnboardFormValues;
  onChange: (next: OnboardFormValues) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const copy = tCopy(language);
  const [customSkill, setCustomSkill] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const tradeMeta = getTradeMeta(values.trade);

  const handleTradeChange = (nextTrade: Trade) => {
    const meta = getTradeMeta(nextTrade);
    onChange({
      ...values,
      trade: nextTrade,
      skills: meta.suggestedSkills.slice(0, 2),
    });
  };

  const toggleSkill = (skill: string) => {
    const skills = values.skills.includes(skill)
      ? values.skills.filter((s) => s !== skill)
      : [...values.skills, skill];
    onChange({ ...values, skills });
  };

  const addCustomSkill = () => {
    const s = customSkill.trim();
    if (!s || values.skills.includes(s)) return;
    onChange({ ...values, skills: [...values.skills, s].slice(0, 6) });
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
          trade: values.trade,
          city: values.city,
          experienceYears: values.experienceYears,
          skills: values.skills,
          draft: values.bio,
          language,
        }),
      });
      const data = await res.json();
      if (data?.text) {
        onChange({ ...values, bio: data.text });
      }
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm font-semibold text-amber-900">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
        <span>{copy.onboard.checkDetails}</span>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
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
              value={values.name}
              onChange={(e) => onChange({ ...values, name: e.target.value })}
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
              value={values.nameLocal}
              onChange={(e) => onChange({ ...values, nameLocal: e.target.value })}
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
              const selected = values.trade === t.id;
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
                    <p className="text-sm font-bold">{getTradeLabel(t.id, language)}</p>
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
              value={values.city}
              onChange={(e) => onChange({ ...values, city: e.target.value })}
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
              value={values.area}
              onChange={(e) => onChange({ ...values, area: e.target.value })}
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
              value={values.experienceYears}
              onChange={(e) =>
                onChange({ ...values, experienceYears: Number(e.target.value) })
              }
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
              value={values.phone}
              onChange={(e) => onChange({ ...values, phone: e.target.value })}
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
              value={values.dailyRate}
              onChange={(e) => onChange({ ...values, dailyRate: e.target.value })}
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
            {Array.from(new Set([...tradeMeta.suggestedSkills, ...values.skills])).map(
              (skill) => {
                const active = values.skills.includes(skill);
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
              }
            )}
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
            value={values.bio}
            onChange={(e) => onChange({ ...values, bio: e.target.value })}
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
  );
}
