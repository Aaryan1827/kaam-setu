'use client';

import React from 'react';
import Image from 'next/image';
import { Briefcase, HardHat } from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';
import { Card } from '@/components/ui/Card';

export function RoleChooserModal() {
  const { roleChosen, hydrated, chooseRole } = useRole();
  const { language, setLanguage } = useStore();
  const copy = tCopy(language);

  if (!hydrated || roleChosen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
    >
      <Card className="w-full max-w-xl overflow-hidden border-slate-200 bg-white shadow-xl">
        <div className="bg-gradient-to-b from-sky-100 via-white to-white px-6 pt-6 pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.jpg"
                alt="KAAM-SETU"
                width={54}
                height={40}
                sizes="54px"
                className="h-10 w-auto rounded-xl object-contain"
              />
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                {copy.brand}
              </span>
            </div>

            <div className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5">
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'hi', label: 'हिन्दी' },
                  { code: 'mr', label: 'मराठी' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    language === opt.code
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <h2
            id="role-modal-title"
            className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900"
          >
            {copy.role.modalTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {copy.role.modalSubtitle}
          </p>
        </div>

        <div className="grid gap-3 p-6 pt-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => chooseRole('worker')}
            className="group flex flex-col items-start rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-[#16A34A] transition-colors group-hover:bg-[#16A34A] group-hover:text-white">
              <HardHat className="h-6 w-6" />
            </span>
            <p className="mt-4 text-lg font-bold text-slate-900">
              {copy.role.iAmWorker}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {copy.role.iAmWorkerDesc}
            </p>
          </button>

          <button
            type="button"
            onClick={() => chooseRole('customer')}
            className="group flex flex-col items-start rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <Briefcase className="h-6 w-6" />
            </span>
            <p className="mt-4 text-lg font-bold text-slate-900">
              {copy.role.iNeedWorker}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {copy.role.iNeedWorkerDesc}
            </p>
          </button>
        </div>
      </Card>
    </div>
  );
}
