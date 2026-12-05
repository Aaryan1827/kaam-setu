'use client';

import React from 'react';
import Link from 'next/link';
import { TRADES, getTradeLabel, getTradeTagline } from '@/data/trades';
import { tCopy } from '@/data/i18n';
import { useStore } from '@/lib/store';
import { Card } from '@/components/ui/Card';
import { TradeIcon } from '@/components/TradeIcon';

export function TradeGrid() {
  const { language, workers } = useStore();
  const copy = tCopy(language);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
      {TRADES.map((trade) => {
        const count = workers.filter((w) => w.trade === trade.id).length;
        return (
          <Link key={trade.id} href={`/workers?trade=${trade.id}`}>
            <Card
              interactive
              className="flex h-full flex-col items-start justify-between p-4 sm:p-5"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${trade.accentBg} ${trade.accentText}`}
              >
                <TradeIcon trade={trade.id} className="h-6 w-6" />
              </div>
              <div className="mt-4">
                <p className="text-base font-bold text-slate-900">
                  {getTradeLabel(trade.id, language)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {getTradeTagline(trade.id, language)}
                </p>
                <p className="mt-2 text-xs font-semibold text-blue-600">
                  {count} {copy.nav.workers.toLowerCase()}
                </p>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
