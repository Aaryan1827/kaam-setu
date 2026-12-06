import type { Language, Trade } from '@/types';

export const TRADE_IDS = [
  'Mason',
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'Welder',
] as const satisfies readonly Trade[];

export interface TradeMeta {
  id: Trade;
  labelEn: string;
  labelHi: string;
  labelMr: string;
  taglineEn: string;
  taglineHi: string;
  taglineMr: string;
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
    labelMr: 'गवंडी',
    taglineEn: 'Tiling, plastering & civil work',
    taglineHi: 'टाइलिंग, प्लास्टर और निर्माण कार्य',
    taglineMr: 'टायलिंग, प्लास्टर आणि बांधकाम',
    accentBg: 'bg-sky-50',
    accentText: 'text-blue-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/mason-wall-before.svg',
      afterImg: '/portfolio/mason-wall-after.svg',
    },
    suggestedSkills: [
      'Vitrified Tiling',
      'Waterproofing',
      'Brick Masonry',
      'Granite Fitting',
    ],
  },
  {
    id: 'Electrician',
    labelEn: 'Electrician',
    labelHi: 'बिजली मिस्त्री',
    labelMr: 'इलेक्ट्रिशियन',
    taglineEn: 'Wiring, MCB panels & lighting',
    taglineHi: 'वायरिंग, एमसीबी पैनल और लाइटिंग',
    taglineMr: 'वायरिंग, एमसीबी पॅनेल आणि लाइटिंग',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/electrician-panel-before.svg',
      afterImg: '/portfolio/electrician-panel-after.svg',
    },
    suggestedSkills: [
      'MCB Panels',
      'Inverter Setup',
      'Concealed Wiring',
      'LED Lighting',
    ],
  },
  {
    id: 'Plumber',
    labelEn: 'Plumber',
    labelHi: 'नल मिस्त्री',
    labelMr: 'प्लंबर',
    taglineEn: 'Piping, leak fixes & bath fittings',
    taglineHi: 'पाइपिंग, लीकेज और बाथरूम फिटिंग',
    taglineMr: 'पायपिंग, गळती दुरुस्ती आणि बाथरूम फिटिंग',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/plumber-bath-before.svg',
      afterImg: '/portfolio/plumber-bath-after.svg',
    },
    suggestedSkills: [
      'CPVC Piping',
      'Leak Detection',
      'Sanitary Fittings',
      'Pump Setup',
    ],
  },
  {
    id: 'Carpenter',
    labelEn: 'Carpenter',
    labelHi: 'बढ़ई',
    labelMr: 'सुतार',
    taglineEn: 'Modular kitchens, doors & furniture',
    taglineHi: 'मॉड्यूलर किचन, दरवाजे और फर्नीचर',
    taglineMr: 'मॉड्यूलर किचन, दरवाजे आणि फर्निचर',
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
    labelMr: 'पेंटर',
    taglineEn: 'Putty, emulsion & damp proofing',
    taglineHi: 'पुट्टी, पेंट और सीलन उपचार',
    taglineMr: 'पुट्टी, रंगकाम आणि ओल प्रतिबंधक कोट',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/painter-room-before.svg',
      afterImg: '/portfolio/painter-room-after.svg',
    },
    suggestedSkills: [
      'Putty & Primer',
      'Texture Walls',
      'Exterior Coat',
      'Wood Polish',
    ],
  },
  {
    id: 'Welder',
    labelEn: 'Welder',
    labelHi: 'वेल्डर',
    labelMr: 'वेल्डर',
    taglineEn: 'Gates, safety grills & steel work',
    taglineHi: 'गेट, सेफ्टी ग्रिल और स्टील कार्य',
    taglineMr: 'गेट, सेफ्टी ग्रिल आणि स्टील काम',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    defaultPortfolio: {
      beforeImg: '/portfolio/welder-gate-before.svg',
      afterImg: '/portfolio/welder-gate-after.svg',
    },
    suggestedSkills: [
      'MS Safety Grills',
      'Sliding Gates',
      'SS Railings',
      'Shed Fabrication',
    ],
  },
];

export function getTradeMeta(trade: Trade): TradeMeta {
  return TRADES.find((t) => t.id === trade) ?? TRADES[0];
}

export function getTradeLabel(trade: Trade, language: Language): string {
  const meta = getTradeMeta(trade);
  if (language === 'mr') return meta.labelMr;
  if (language === 'hi') return meta.labelHi;
  return meta.labelEn;
}

export function getTradeTagline(trade: Trade, language: Language): string {
  const meta = getTradeMeta(trade);
  if (language === 'mr') return meta.taglineMr;
  if (language === 'hi') return meta.taglineHi;
  return meta.taglineEn;
}
