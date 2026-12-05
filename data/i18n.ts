import en from '@/locales/en.json';
import hi from '@/locales/hi.json';
import mr from '@/locales/mr.json';
import type { Language } from '@/types';

export type LocaleMessages = typeof en;

export const COPY: Record<Language, LocaleMessages> = {
  en,
  hi,
  mr,
};

export function tCopy(lang: Language): LocaleMessages {
  return COPY[lang] ?? COPY.en;
}

export function t(lang: Language, path: string): string {
  const parts = path.split('.');
  let current: unknown = COPY[lang] ?? COPY.en;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === 'string' ? current : path;
}
