'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import {
  AlertCircle,
  Briefcase,
  Home,
  IdCard,
  LayoutDashboard,
  PlusCircle,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { useRole } from '@/lib/role-context';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';

const RoleChooserModal = dynamic(
  () => import('@/components/RoleChooserModal').then((m) => m.RoleChooserModal),
  { ssr: false }
);

const CompareBar = dynamic(
  () => import('@/components/CompareBar').then((m) => m.CompareBar),
  { ssr: false }
);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, setRole, currentWorkerId, toast, clearToast } = useRole();
  const { language, setLanguage } = useStore();
  const copy = tCopy(language);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const navItems =
    role === 'worker'
      ? [
          { href: '/', label: copy.nav.home, icon: Home },
          { href: '/workers', label: copy.nav.workers, icon: Search },
          { href: '/jobs', label: copy.nav.jobs, icon: Briefcase },
          { href: '/dashboard', label: copy.nav.dashboard, icon: LayoutDashboard },
          currentWorkerId
            ? {
                href: `/worker/${currentWorkerId}`,
                label: copy.nav.myProfile,
                icon: IdCard,
              }
            : { href: '/onboard', label: copy.nav.onboard, icon: IdCard },
        ]
      : [
          { href: '/', label: copy.nav.home, icon: Home },
          { href: '/workers', label: copy.nav.workers, icon: Search },
          { href: '/jobs', label: copy.nav.jobs, icon: Briefcase },
          { href: '/jobs/new', label: copy.nav.postJob, icon: PlusCircle },
          { href: '/dashboard', label: copy.nav.dashboard, icon: LayoutDashboard },
        ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/workers') {
      return (
        pathname.startsWith('/workers') ||
        (pathname.startsWith('/worker/') &&
          (!currentWorkerId || pathname !== `/worker/${currentWorkerId}`))
      );
    }
    if (href === '/jobs') {
      return pathname === '/jobs';
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen flex-col pb-24 md:pb-0">
      <RoleChooserModal />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 right-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg sm:left-auto"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-sky-400" />
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Close notification"
            className="rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Desktop & Mobile Top Navbar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.jpg"
              alt="KAAM-SETU"
              width={54}
              height={40}
              sizes="54px"
              priority
              className="h-10 w-auto rounded-xl object-contain"
            />
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                KAAM-SETU
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Har Hunar Ki Pehchaan
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Language Switcher & Demo Mode Role Switcher */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'hi', label: 'हिन्दी' },
                  { code: 'mr', label: 'मराठी' },
                ] as const
              ).map((langOption) => (
                <button
                  key={langOption.code}
                  type="button"
                  onClick={() => setLanguage(langOption.code)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    language === langOption.code
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {langOption.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setRole(role === 'customer' ? 'worker' : 'customer')}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-all hover:border-sky-300 hover:bg-sky-50/50 cursor-pointer"
              title="Switch demo role between Customer and Worker"
            >
              <UserCheck
                className={`h-3.5 w-3.5 ${
                  role === 'worker' ? 'text-[#16A34A]' : 'text-blue-600'
                }`}
              />
              <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                {copy.role.switchHint}
              </span>
              <span>{role === 'worker' ? copy.role.worker : copy.role.customer}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      <CompareBar />

      {/* Footer */}
      <footer className="bg-slate-900 text-white">
        <div className="h-1 bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#16A34A]" />
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="text-base font-extrabold tracking-tight text-white">
              {copy.brand}
            </p>
            <p className="mt-0.5 text-xs text-slate-300">{copy.tagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-200">
            <Link href="/workers" className="hover:text-sky-300">
              {copy.nav.workers}
            </Link>
            <Link href="/jobs" className="hover:text-sky-300">
              {copy.nav.jobs}
            </Link>
            <Link href="/dashboard" className="hover:text-sky-300">
              {copy.nav.dashboard}
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Pill Bottom Bar */}
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 md:hidden">
        <nav
          aria-label="Mobile navigation"
          className="flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/95 p-1.5 ks-shadow-lg backdrop-blur-md"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className={`flex items-center gap-1.5 rounded-full transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-4 py-2.5 text-white shadow-sm'
                    : 'p-2.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {active && (
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
