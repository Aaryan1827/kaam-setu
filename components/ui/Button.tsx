import React from 'react';
import Link from 'next/link';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
}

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
      } items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#38BDF8] px-5 py-3.5 text-base font-semibold text-white shadow-[0_10px_24px_-8px_rgba(37,99,235,0.55)] transition-all duration-200 hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${className}`}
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
      ? 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.45)] hover:brightness-105'
      : variant === 'ghost'
        ? 'bg-transparent text-slate-600 hover:bg-slate-100'
        : 'border border-slate-200 bg-white text-slate-800 shadow-sm hover:bg-slate-50';

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-150 cursor-pointer disabled:opacity-60 ${styles} ${className}`}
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
  const base = `inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:shadow-md cursor-pointer ${className}`;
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
