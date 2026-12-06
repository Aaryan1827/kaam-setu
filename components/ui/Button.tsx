import React from 'react';
import Link from 'next/link';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/60 focus-visible:ring-offset-2';

export function PrimaryButton({
  children,
  className = '',
  fullWidth = true,
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      className={`${
        fullWidth ? 'w-full' : 'inline-flex'
      } min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-5 py-2.5 text-base font-semibold text-white ks-shadow-md transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${FOCUS_RING} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function PillButton({
  children,
  variant = 'secondary',
  className = '',
  ...props
}: PillButtonProps) {
  const styles =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white ks-shadow-md hover:brightness-105'
      : variant === 'ghost'
        ? 'bg-transparent text-slate-600 hover:bg-slate-100'
        : 'border border-slate-200/80 bg-white text-slate-800 ks-shadow-sm hover:bg-slate-50';

  return (
    <button
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${FOCUS_RING} ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface IconSquareButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  label: string;
}

export function IconSquareButton({
  children,
  href,
  label,
  className = '',
  ...props
}: IconSquareButtonProps) {
  const base = `inline-flex h-11 w-11 min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-700 ks-shadow-sm transition-all duration-150 hover:bg-slate-50 hover:ks-shadow-md active:scale-[0.98] cursor-pointer ${FOCUS_RING} ${className}`;
  if (href) {
    return (
      <Link href={href} aria-label={label} className={base}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} className={base} {...props}>
      {children}
    </button>
  );
}
