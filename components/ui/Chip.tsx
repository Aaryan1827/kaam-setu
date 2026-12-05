import React from 'react';

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function Chip({
  children,
  selected = false,
  className = '',
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-150 cursor-pointer ${
        selected
          ? 'bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white shadow-sm'
          : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/40'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
