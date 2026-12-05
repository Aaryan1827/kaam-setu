import React from 'react';
import {
  Droplets,
  Flame,
  Hammer,
  PaintRoller,
  Ruler,
  Zap,
} from 'lucide-react';
import type { Trade } from '@/types';

export function TradeIcon({
  trade,
  className = 'h-5 w-5',
}: {
  trade: Trade;
  className?: string;
}) {
  switch (trade) {
    case 'Mason':
      return <Hammer className={className} />;
    case 'Electrician':
      return <Zap className={className} />;
    case 'Plumber':
      return <Droplets className={className} />;
    case 'Carpenter':
      return <Ruler className={className} />;
    case 'Painter':
      return <PaintRoller className={className} />;
    case 'Welder':
      return <Flame className={className} />;
  }
}
