import type { Locale } from '../config/siteConfig';
import en from './locales/en.json';
import ko from './locales/ko.json';
import type { TranslationDictionary } from './types';

export type { Locale };
export type { TranslationDictionary } from './types';

const dictionaries: Record<Locale, TranslationDictionary> = {
  en: en as TranslationDictionary,
  ko: ko as TranslationDictionary,
};

export function getDictionary(locale: Locale): TranslationDictionary {
  return dictionaries[locale];
}

export function t(
  locale: Locale,
  template: string,
  params: Record<string, string | number> = {},
): string {
  let out = template;
  for (const [key, value] of Object.entries(params)) {
    out = out.split(`{${key}}`).join(String(value));
  }
  void locale;
  return out;
}

function stripTrailingSlash(path: string): string {
  const withLeading = path.startsWith('/') ? path : `/${path}`;
  const stripped = withLeading.replace(/\/+$/, '');
  return stripped === '' ? '/' : stripped;
}

/** Canonical route form served by Cloudflare Pages (directory URLs end in `/`). */
export function normalizePathname(path: string): string {
  const clean = stripTrailingSlash(path);
  return clean === '/' ? '/' : `${clean}/`;
}

export function getLocalizedPath(path: string, locale: Locale): string {
  const clean = stripTrailingSlash(path);
  if (locale === 'en') {
    if (clean === '/ko') return '/';
    const withoutKo = clean.replace(/^\/ko(?=\/)/, '');
    return normalizePathname(withoutKo || '/');
  }
  if (clean === '/' || clean === '/ko') return '/ko/';
  // Idempotent: /ko/... inputs must not become /ko/ko/... on nested KO pages.
  const withoutKo = clean.replace(/^\/ko(?=\/)/, '');
  return normalizePathname(withoutKo === '' ? '/ko' : `/ko${withoutKo}`);
}

export function formatUsd(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatIndexValue(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPct(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`;
}

export function formatSignedPct(value: number, digits = 0): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${Math.abs(value).toFixed(digits)}%`;
}

export function formatSignedPp(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${Math.abs(value).toFixed(0)}%p`;
}

/** Deterministic UTC display for AI brief timestamps (no SSR/client TZ drift). */
export function formatUtcTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export function buildFaqJsonLd(
  locale: Locale,
  dict: TranslationDictionary,
  params: Record<string, string | number> = {},
): Record<string, unknown> {
  const faq = dict.faq;
  const items = [1, 2, 3, 4].map((n) => ({
    '@type': 'Question',
    name: t(locale, faq[`q${n}` as 'q1'], params),
    acceptedAnswer: {
      '@type': 'Answer',
      text: t(locale, faq[`a${n}` as 'a1'], params),
    },
  }));
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items,
  };
}

export function buildWebAppJsonLd(locale: Locale, url: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'DotWay',
    url,
    inLanguage: locale,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
}
