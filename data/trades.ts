import type { Trade } from '@/types';

export interface TradeMeta {
  id: Trade;
  labelEn: string;
  labelHi: string;
  taglineEn: string;
  taglineHi: string;
  accentBg: string;
  accentText: string;
  defaultPortfolio: { beforeImg: string; afterImg: string };
  suggestedSkills: string[];
}

export const CITIES = [
  'Jaipur',
  'Delhi NCR',
  'Pune',
  'Bengaluru',
  'Ahmedabad',
  'Lucknow',
] as const;

export const TRADES: TradeMeta[] = [
  {
    id: 'Mason',
    labelEn: 'Mason',
    labelHi: 'राजमिस्त्री',
    taglineEn: 'Tiling, plastering & civil work',
    taglineHi: 'टाइलिंग, प्लास्टर और निर्माण कार्य',
    accentBg: 'bg-sky-50',
    accentText: 'text-blue-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/mason-wall-before.svg',
      afterImg: '/portfolio/mason-wall-after.svg',
    },
    suggestedSkills: ['Vitrified Tiling', 'Waterproofing', 'Brick Masonry', 'Granite Fitting'],
  },
  {
    id: 'Electrician',
    labelEn: 'Electrician',
    labelHi: 'बिजली मिस्त्री',
    taglineEn: 'Wiring, MCB panels & lighting',
    taglineHi: 'वायरिंग, एमसीबी पैनल और लाइटिंग',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/electrician-panel-before.svg',
      afterImg: '/portfolio/electrician-panel-after.svg',
    },
    suggestedSkills: ['MCB Panels', 'Inverter Setup', 'Concealed Wiring', 'LED Lighting'],
  },
  {
    id: 'Plumber',
    labelEn: 'Plumber',
    labelHi: 'नल मिस्त्री',
    taglineEn: 'Piping, leak fixes & bath fittings',
    taglineHi: 'पाइपिंग, लीकेज और बाथरूम फिटिंग',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/plumber-bath-before.svg',
      afterImg: '/portfolio/plumber-bath-after.svg',
    },
    suggestedSkills: ['CPVC Piping', 'Leak Detection', 'Sanitary Fittings', 'Pump Setup'],
  },
  {
    id: 'Carpenter',
    labelEn: 'Carpenter',
    labelHi: 'बढ़ई',
    taglineEn: 'Modular kitchens, doors & furniture',
    taglineHi: 'मॉड्यूलर किचन, दरवाजे और फर्नीचर',
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/carpenter-kitchen-before.svg',
      afterImg: '/portfolio/carpenter-kitchen-after.svg',
    },
    suggestedSkills: ['Modular Kitchens', 'Wardrobes', 'Door Fitting', 'Hinge Repair'],
  },
  {
    id: 'Painter',
    labelEn: 'Painter',
    labelHi: 'रंगसाज़',
    taglineEn: 'Putty, emulsion & damp proofing',
    taglineHi: 'पुट्टी, पेंट और सीलन उपचार',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/painter-room-before.svg',
      afterImg: '/portfolio/painter-room-after.svg',
    },
    suggestedSkills: ['Putty & Primer', 'Texture Walls', 'Exterior Coat', 'Wood Polish'],
  },
  {
    id: 'Welder',
    labelEn: 'Welder',
    labelHi: 'वेल्डर',
    taglineEn: 'Gates, safety grills & steel work',
    taglineHi: 'गेट, सेफ्टी ग्रिल और स्टील कार्य',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/welder-gate-before.svg',
      afterImg: '/portfolio/welder-gate-after.svg',
    },
    suggestedSkills: ['MS Safety Grills', 'Sliding Gates', 'SS Railings', 'Shed Fabrication'],
  },
];

export function getTradeMeta(trade: Trade): TradeMeta {
  return TRADES.find((t) => t.id === trade) ?? TRADES[0];
}
