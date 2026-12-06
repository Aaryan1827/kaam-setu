'use client';

import React from 'react';
import Link from 'next/link';
import { TRADES, getTradeLabel, getTradeTagline } from '@/data/trades';
import { tCopy } from '@/data/i18n';
import { useStore } from '@/lib/store';
import type { Trade } from '@/types';
import { Card } from '@/components/ui/Card';
import { TradeIcon } from '@/components/TradeIcon';

const TRADE_HOVER_TINT: Record<Trade, string> = {
  Mason: 'group-hover:bg-sky-50/70',
  Electrician: 'group-hover:bg-amber-50/70',
  Plumber: 'group-hover:bg-cyan-50/70',
  Carpenter: 'group-hover:bg-orange-50/70',
  Painter: 'group-hover:bg-indigo-50/70',
  Welder: 'group-hover:bg-emerald-50/70',
};

export function TradeGrid() {
  const { language, workers } = useStore();
  const copy = tCopy(language);

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
      {TRADES.map((trade) => {
        const count = workers.filter((w) => w.trade === trade.id).length;
        return (
          <Link
            key={trade.id}
            href={`/workers?trade=${trade.id}`}
            className="group block h-full"
          >
            <Card
              interactive
              className={`flex h-full flex-col justify-between p-4 transition-colors sm:p-5 ${TRADE_HOVER_TINT[trade.id]}`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${trade.accentBg} ${trade.accentText}`}
              >
                <TradeIcon trade={trade.id} className="h-6 w-6" />
              </div>
              <div className="mt-4">
                <p className="text-base font-bold text-slate-900">
                  {getTradeLabel(trade.id, language)}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {getTradeTagline(trade.id, language)}
                </p>
                <span className="mt-3 inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-sky-200/80">
                  {count} {copy.nav.workers.toLowerCase()}
                </span>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
