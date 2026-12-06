'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImg: string;
  afterImg: string;
  title: string;
  hint?: string;
}

export function BeforeAfterSlider({
  beforeImg,
  afterImg,
  title,
  hint = 'Drag slider to compare before and after',
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(52);

  return (
    <div className="space-y-2">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 select-none">
        <Image
          src={afterImg}
          alt={`${title} after work`}
          width={800}
          height={500}
          unoptimized
          className="h-full w-full object-cover"
          draggable={false}
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeImg}
            alt={`${title} before work`}
            width={800}
            height={500}
            unoptimized
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          Before
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#16A34A] px-3 py-1 text-xs font-semibold text-white shadow-sm">
          After
        </span>

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(15,23,42,0.5)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white shadow-md">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        <input
          type="range"
          min={5}
          max={95}
          value={position}
          aria-label={`Before and after comparison for ${title}`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="text-xs text-slate-500">{hint}</p>
    </div>
  );
}
