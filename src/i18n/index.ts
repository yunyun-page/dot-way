import type { Locale } from '../config/siteConfig';
import en from './locales/en.json';
import ko from './locales/ko.json';
import type { TranslationDictionary } from './types';

export type { Locale };
export type { TranslationDictionary } from './types';
export {
  buildFaqJsonLd,
  buildWebAppJsonLd,
  formatIndexValue,
  formatPct,
  formatSignedPct,
  formatSignedPp,
  formatUsd,
  formatUtcTimestamp,
  getLocalizedPath,
  normalizePathname,
  t,
} from './format';

const dictionaries: Record<Locale, TranslationDictionary> = {
  en: en as TranslationDictionary,
  ko: ko as TranslationDictionary,
};

export function getDictionary(locale: Locale): TranslationDictionary {
  return dictionaries[locale];
}
