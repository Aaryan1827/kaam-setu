'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { IdCard } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { CITIES, getTradeMeta } from '@/data/trades';
import type { Worker } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { PillButton, PrimaryButton } from '@/components/ui/Button';
import { RoleGate } from '@/components/RoleGate';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { OnboardSuccessView } from '@/components/OnboardSuccessView';
import {
  OnboardConfirmForm,
  type OnboardFormValues,
} from '@/components/OnboardConfirmForm';
import type { ExtractedProfile } from '@/components/VoiceCaptureCard';

const VoiceCaptureCard = dynamic(
  () => import('@/components/VoiceCaptureCard').then((m) => m.VoiceCaptureCard),
  {
    ssr: false,
    loading: () => <div className="skeleton-shimmer h-80 w-full rounded-3xl" />,
  }
);

function OnboardContent() {
  const { currentWorkerId } = useRole();
  const { addWorker, workers, language } = useStore();
  const copy = tCopy(language);

  const [showConfirmForm, setShowConfirmForm] = useState(false);
  const [createdWorker, setCreatedWorker] = useState<Worker | null>(null);
  const [formValues, setFormValues] = useState<OnboardFormValues>({
    name: '',
    nameLocal: '',
    trade: 'Mason',
    city: CITIES[0],
    area: '',
    experienceYears: 3,
    phone: '+91 98',
    dailyRate: '₹850 / day',
    skills: ['Vitrified Tiling', 'Waterproofing'],
    bio: '',
  });

  const previewId = `KS-${String(workers.length + 1).padStart(4, '0')}`;

  const handleExtracted = (data: ExtractedProfile) => {
    setFormValues((prev) => ({
      ...prev,
      name: data.name || prev.name,
      nameLocal: data.nameLocal || prev.nameLocal,
      trade: data.trade ?? prev.trade,
      city: data.city || prev.city,
      experienceYears:
        typeof data.experienceYears === 'number'
          ? data.experienceYears
          : prev.experienceYears,
      skills: data.skills && data.skills.length > 0 ? data.skills : prev.skills,
    }));
    setShowConfirmForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formValues.name.trim()) return;
    const photoIndex = (workers.length % 15) + 1;
    const avatarPath = `/avatars/ks-${String(photoIndex).padStart(4, '0')}.svg`;
    const displayName = formValues.nameLocal.trim()
      ? `${formValues.name.trim()} (${formValues.nameLocal.trim()})`
      : formValues.name.trim();
    const tradeMeta = getTradeMeta(formValues.trade);

    const created = addWorker({
      name: displayName,
      trade: formValues.trade,
      skills:
        formValues.skills.length > 0
          ? formValues.skills
          : tradeMeta.suggestedSkills.slice(0, 2),
      experienceYears: Number(formValues.experienceYears) || 0,
      city: formValues.city.trim() || CITIES[0],
      area: formValues.area.trim() || 'City Center',
      availability: 'Available',
      verified: false,
      phone: formValues.phone.trim() || '+91 98000 00000',
      bio:
        formValues.bio.trim() ||
        `Experienced ${formValues.trade.toLowerCase()} in ${formValues.city} with ${formValues.experienceYears} years of reliable residential work.`,
      photo: avatarPath,
      dailyRate: formValues.dailyRate.trim() || '₹850 / day',
      verifiedJobsCount: 0,
      projects: [],
    });

    if (created) {
      setCreatedWorker(created);
    }
  };

  if (createdWorker) {
    return <OnboardSuccessView worker={createdWorker} language={language} />;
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
        <ErrorBoundary fallbackMessage={copy.onboard.micError}>
          <VoiceCaptureCard
            language={language}
            showConfirmForm={showConfirmForm}
            onShowManual={() => setShowConfirmForm(true)}
            onExtracted={handleExtracted}
          />
        </ErrorBoundary>

        {showConfirmForm && (
          <OnboardConfirmForm
            language={language}
            values={formValues}
            onChange={setFormValues}
            onSubmit={handleSubmit}
          />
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
