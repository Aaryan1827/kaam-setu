'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  IdCard,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Square,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, TRADES, getTradeLabel, getTradeMeta } from '@/data/trades';
import { computeKaamScore } from '@/lib/kaamScore';
import type { Language, Trade, Worker } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { TradeIcon } from '@/components/TradeIcon';
import { RoleGate } from '@/components/RoleGate';
import { WorkerIdCard } from '@/components/WorkerIdCard';
import { KaamScoreBadge } from '@/components/KaamScoreBadge';

type VoiceState = 'idle' | 'listening' | 'processing' | 'done' | 'error';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const SPEECH_LANG_MAP: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

function OnboardContent() {
  const { currentWorkerId } = useRole();
  const { addWorker, workers, language } = useStore();
  const copy = tCopy(language);

  // Voice capture state
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micDenied, setMicDenied] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [showTextFallback, setShowTextFallback] = useState(false);
  const [showConfirmForm, setShowConfirmForm] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Created worker state (shows QR ID + KaamScore before navigating)
  const [createdWorker, setCreatedWorker] = useState<Worker | null>(null);

  // Editable confirmation form fields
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSpeechSupported(false);
      setShowTextFallback(true);
    }
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const tradeMeta = getTradeMeta(trade);
  const previewId = `KS-${String(workers.length + 1).padStart(4, '0')}`;

  const parseTranscript = async (textToParse: string) => {
    const clean = textToParse.trim();
    if (!clean) return;
    setVoiceState('processing');
    setVoiceError(null);

    try {
      const res = await fetch('/api/parse-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: clean, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVoiceState('error');
        setVoiceError(data?.error || copy.onboard.micError);
        setShowTextFallback(true);
        return;
      }

      if (typeof data.name === 'string' && data.name) {
        setName(data.name);
      }
      if (typeof data.nameLocal === 'string' && data.nameLocal) {
        setNameLocal(data.nameLocal);
      }
      if (
        typeof data.trade === 'string' &&
        TRADES.some((t) => t.id === data.trade)
      ) {
        setTrade(data.trade as Trade);
      }
      if (typeof data.city === 'string' && data.city) {
        setCity(data.city);
      }
      if (typeof data.experienceYears === 'number') {
        setExperienceYears(data.experienceYears);
      }
      if (Array.isArray(data.skills) && data.skills.length > 0) {
        setSelectedSkills(data.skills);
      }

      setVoiceState('done');
      setShowConfirmForm(true);
    } catch {
      setVoiceState('error');
      setVoiceError(copy.onboard.micError);
      setShowTextFallback(true);
    }
  };

  const handleMicToggle = () => {
    if (voiceState === 'listening') {
      recognitionRef.current?.stop();
      setVoiceState('idle');
      if (transcript.trim()) {
        void parseTranscript(transcript);
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      setShowTextFallback(true);
      return;
    }

    setVoiceError(null);
    const recognition = new SpeechRec();
    recognition.lang = SPEECH_LANG_MAP[language];
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalTranscript = '';

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript + ' ';
        } else {
          interim += result[0].transcript;
        }
      }
      setTranscript((finalTranscript + interim).trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicDenied(true);
        setShowTextFallback(true);
        setVoiceError(copy.onboard.micDenied);
      } else {
        setVoiceError(copy.onboard.micError);
      }
      setVoiceState('error');
    };

    recognition.onend = () => {
      setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
    };

    recognitionRef.current = recognition;
    setTranscript('');
    setVoiceState('listening');
    recognition.start();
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

  // Show newly created Worker QR ID Card + Rising KaamScore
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

  // Enforce 1 profile per worker account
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

  const showTypedInput = !speechSupported || micDenied || showTextFallback;

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title={copy.onboard.voiceTitle}
        subtitle={`ID: ${previewId}`}
        backHref="/"
      />

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
        {/* Voice-First Capture Card */}
        <Card className="overflow-hidden border-slate-200 p-6 sm:p-8">
          <div className="text-center">
            <p className="text-base font-bold text-slate-900">
              {copy.onboard.voicePrompt}
            </p>

            {/* Large Mic Button */}
            <div className="relative mx-auto my-6 flex h-28 w-28 items-center justify-center">
              {voiceState === 'listening' && (
                <span className="absolute inset-0 animate-ping rounded-full bg-sky-400/40" />
              )}
              <button
                type="button"
                disabled={!speechSupported || voiceState === 'processing'}
                onClick={handleMicToggle}
                aria-label={
                  voiceState === 'listening'
                    ? copy.onboard.micListening
                    : copy.onboard.micIdle
                }
                className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                  voiceState === 'listening'
                    ? 'bg-red-500 shadow-red-500/35'
                    : voiceState === 'done'
                      ? 'bg-[#16A34A] shadow-green-500/35'
                      : 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] shadow-blue-500/35 hover:scale-105'
                }`}
              >
                {voiceState === 'processing' ? (
                  <Loader2 className="h-9 w-9 animate-spin" />
                ) : voiceState === 'listening' ? (
                  <Square className="h-8 w-8 fill-white" />
                ) : !speechSupported || micDenied ? (
                  <MicOff className="h-9 w-9" />
                ) : (
                  <Mic className="h-9 w-9" />
                )}
              </button>
            </div>

            {/* Voice State Label */}
            <p className="text-sm font-semibold text-slate-700">
              {voiceState === 'listening'
                ? copy.onboard.micListening
                : voiceState === 'processing'
                  ? copy.onboard.micProcessing
                  : voiceState === 'done'
                    ? copy.onboard.micDone
                    : !speechSupported
                      ? copy.onboard.micUnsupported
                      : micDenied
                        ? copy.onboard.micDenied
                        : copy.onboard.micIdle}
            </p>

            {voiceError && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{voiceError}</span>
              </div>
            )}

            {/* Live Transcript Preview */}
            {transcript && (
              <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-left text-sm text-slate-800">
                <p className="text-xs font-semibold text-blue-700 uppercase">
                  Transcript ({SPEECH_LANG_MAP[language]})
                </p>
                <p className="mt-1">{transcript}</p>
              </div>
            )}

            {/* Example Sentences */}
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-left">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                {copy.onboard.examplesLabel}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                <li>{copy.onboard.example1}</li>
                <li>{copy.onboard.example2}</li>
              </ul>
            </div>

            {/* Typed-text fallback + Manual link */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              {!showTypedInput && (
                <button
                  type="button"
                  onClick={() => setShowTextFallback(true)}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  {copy.onboard.typeFallbackLabel}
                </button>
              )}
              {!showConfirmForm && (
                <button
                  type="button"
                  onClick={() => setShowConfirmForm(true)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                >
                  {copy.onboard.manualLink}
                </button>
              )}
            </div>
          </div>

          {showTypedInput && (
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
              <label
                htmlFor="voice-fallback-input"
                className="block text-sm font-semibold text-slate-800"
              >
                {copy.onboard.typeFallbackLabel}
              </label>
              <textarea
                id="voice-fallback-input"
                rows={3}
                maxLength={1000}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={copy.onboard.typeFallbackPlaceholder}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-blue-500"
              />
              <PrimaryButton
                type="button"
                disabled={!transcript.trim() || voiceState === 'processing'}
                onClick={() => void parseTranscript(transcript)}
              >
                <Sparkles className="h-4 w-4" />
                {copy.onboard.extractBtn}
              </PrimaryButton>
            </div>
          )}
        </Card>

        {/* Editable Confirmation Form */}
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

export default function OnboardPage() {
  return (
    <RoleGate allowedRole="worker" redirectTo="/dashboard">
      <OnboardContent />
    </RoleGate>
  );
}
