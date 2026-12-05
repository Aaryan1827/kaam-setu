'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Home,
  IdCard,
  LayoutDashboard,
  Search,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { tCopy } from '@/data/i18n';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, setRole, language, setLanguage } = useStore();
  const copy = tCopy(language);

  const navItems = [
    { href: '/', label: copy.nav.home, icon: Home },
    { href: '/workers', label: copy.nav.workers, icon: Search },
    { href: '/jobs', label: copy.nav.jobs, icon: Briefcase },
    { href: '/dashboard', label: copy.nav.dashboard, icon: LayoutDashboard },
    { href: '/onboard', label: copy.nav.onboard, icon: IdCard },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/workers') {
      return pathname.startsWith('/workers') || pathname.startsWith('/worker/');
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen flex-col pb-24 md:pb-0">
      {/* Desktop & Mobile Top Navbar */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-sm">
              <Wrench className="h-5 w-5" />
            </span>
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

          {/* Language Switcher & Role Switcher */}
          <div className="flex items-center gap-2">
            <div
              className="flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  language === 'hi'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                हिन्दी
              </button>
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
              <span className="hidden sm:inline text-slate-400">
                {copy.role.switchHint}:
              </span>
              <span>
                {role === 'worker' ? copy.role.worker : copy.role.customer}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Desktop Footer */}
      <footer className="hidden border-t border-slate-200 bg-white py-6 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 text-sm text-slate-500 lg:px-8">
          <p className="font-medium text-slate-700">
            KAAM-SETU — {copy.tagline}
          </p>
          <div className="flex items-center gap-5">
            <Link href="/workers" className="hover:text-blue-600">
              {copy.nav.workers}
            </Link>
            <Link href="/jobs" className="hover:text-blue-600">
              {copy.nav.jobs}
            </Link>
            <Link href="/onboard" className="hover:text-blue-600">
              {copy.nav.onboard}
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Pill Bottom Bar */}
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 md:hidden">
        <nav
          aria-label="Mobile navigation"
          className="flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 p-1.5 shadow-lg backdrop-blur-md"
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
