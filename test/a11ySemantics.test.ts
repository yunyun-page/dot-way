import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '../src/i18n/index';
import snapshot from '../src/config/macroSnapshots/latest.json';
import brief from '../src/config/macroSnapshots/latestBrief.json';
import { RANGES } from '../src/config/quantParams';
import type { MacroSnapshot } from '../src/services/macroFeedService';
import type { MarketBrief } from '../src/services/briefService';
import { DotWayApp } from '../src/ui/components/DotWayApp';
import { HeroVerdict } from '../src/ui/components/HeroVerdict';
import {
  FloatingRateDock,
  isolateBodySiblings,
  type IsolatableElement,
} from '../src/ui/components/FloatingRateDock';
import { BondComparePanel } from '../src/ui/components/BondComparePanel';
import { createInitialState } from '../src/ui/store/useDotWayStore';

describe('ARIA semantics for disclosure, toggle, toast, and dock', () => {
  it('HeroVerdict renders a native button disclosure instead of div[role="button"]', () => {
    const dict = getDictionary('en');
    const html = renderToStaticMarkup(
      createElement(HeroVerdict, {
        dict,
        verdict: { badge: 'Caution', title: 'Test verdict', body: 'Test body', tone: 'caution' },
        summary: { cash: 37, equities: 48, hedgesBonds: 15 },
        macro: {
          ffr: '4.375%',
          dot2027: '3.375%',
          yields1020: '4.2% / 4.5%',
          pceGdp: '2.5% / 2.1%',
          sp500: '5,800',
          vix: '18.2',
          vixCaution: false,
        },
        brief: brief.locales.en,
        briefMeta: 'Updated recently',
      }),
    );

    expect(html).not.toMatch(/<div[^>]*class="ticker"[^>]*role="button"/);
    expect(html).toMatch(/<div class="ticker"><button type="button" class="ticker-trigger" aria-expanded="false" aria-controls="market-brief-detail">/);
    expect(html).not.toContain('id="market-brief-detail"');
  });

  it('DotWayApp renders aria-pressed on theme toggle and mounts persistent role="status" live region', () => {
    const html = renderToStaticMarkup(
      createElement(DotWayApp, {
        locale: 'en',
        currentPath: '/',
        snapshot: snapshot as MacroSnapshot,
        brief: brief as MarketBrief,
        ranges: RANGES,
      }),
    );

    expect(html).toMatch(/<button[^>]*class="btn theme-toggle-btn"[^>]*aria-pressed="false"/);
    expect(html).toMatch(/<div class="toast-region" role="status" aria-live="polite" aria-atomic="true"><\/div>/);
  });

  it('FloatingRateDock keeps desktop dialog inline without aria-modal when expanded in non-mobile SSR', () => {
    const dict = getDictionary('en');
    const state = {
      ...createInitialState('en', snapshot.fedFunds.mid),
      dockExpanded: true,
    };
    const html = renderToStaticMarkup(
      createElement(FloatingRateDock, {
        dict,
        state,
        ranges: RANGES,
        summaryLine: 'Official Dot Plot',
        onSetMode: () => {},
        onRateChange: () => {},
        onBondSliderChange: () => {},
        onToggleDock: () => {},
        onReset: () => {},
      }),
    );

    expect(html).toMatch(/role="dialog"/);
    expect(html).not.toMatch(/aria-modal="true"/);
  });

  it('BondComparePanel exposes labeled tax-scope group and the ETF≠bond note in SSR', () => {
    const dict = getDictionary('en');
    const html = renderToStaticMarkup(
      createElement(BondComparePanel, {
        dict,
        bondKey: 'TLT',
        destKey: 'stock',
        lossPct: 15,
        customSellPct: 30,
        recommendedPct: 0,
        ytmFormatted: '5.35%',
        durationFormatted: '16.5',
        taxScope: 'taxable',
        taxNote: dict.bond.taxNoteTaxable,
        compareAll: false,
        compareRows: [],
        lossPresets: [{ value: 15, label: '-15%' }],
        scenarios: [],
        onSelectBond: () => {},
        onLossChange: () => {},
        onSellChange: () => {},
        onApplyRecommended: () => {},
        onSelectDest: () => {},
        onTaxScopeChange: () => {},
        onToggleCompareAll: () => {},
      }),
    );
    expect(html).toMatch(/role="group" aria-label="Account type"/);
    expect(html).toContain(dict.bond.etfNote);
    expect(html).toContain(dict.bond.taxNoteTaxable);
    // The side-by-side table stays out of the DOM until the toggle is on.
    expect(html).not.toContain(dict.bond.compareTitle);
  });

  it('DotWayApp SSR ships the forecast caveat, cash-alternative note, and basis disclosure', () => {
    const dict = getDictionary('en');
    const html = renderToStaticMarkup(
      createElement(DotWayApp, {
        locale: 'en',
        currentPath: '/',
        snapshot: snapshot as MacroSnapshot,
        brief: brief as MarketBrief,
        ranges: RANGES,
      }),
    );
    expect(html).toContain(dict.hero.forecastCaveat);
    expect(html).toContain('Cash alternative: 2Y Treasury yields');
    expect(html).toContain('How these weights are computed');
    expect(html).toContain('Cash-yield ladder (snapshot rates)');
    // Mobile dock summary line is present for the fixed bottom bar (Track A6).
    expect(html).toMatch(/mobile-dock-summary/);
  });
});

interface MockElement extends IsolatableElement<MockElement> {}

function createMockElement(
  initialAttributes: Record<string, string> = {},
  descendants: MockElement[] = [],
): MockElement {
  const attrs = new Map<string, string>(Object.entries(initialAttributes));
  const element: MockElement = {
    hasAttribute(name: string) {
      return attrs.has(name);
    },
    getAttribute(name: string) {
      return attrs.get(name) ?? null;
    },
    setAttribute(name: string, value: string) {
      attrs.set(name, value);
    },
    removeAttribute(name: string) {
      attrs.delete(name);
    },
    contains(other: MockElement | null) {
      return other === element || descendants.some((child) => child === other || child.contains(other));
    },
  };
  return element;
}

describe('isolateBodySiblings', () => {
  it('marks background body siblings inert and aria-hidden while keeping backdrop, dialog, and ancestors active', () => {
    const skipLink = createMockElement();
    const appWrap = createMockElement();
    const hubNav = createMockElement();
    const backdrop = createMockElement();
    const dialog = createMockElement();
    const portalHost = createMockElement({}, [dialog]);

    const body = {
      children: [skipLink, appWrap, hubNav, backdrop, portalHost],
    };

    const cleanup = isolateBodySiblings(body, [dialog, backdrop]);

    for (const bg of [skipLink, appWrap, hubNav]) {
      expect(bg.hasAttribute('inert')).toBe(true);
      expect(bg.getAttribute('inert')).toBe('');
      expect(bg.getAttribute('aria-hidden')).toBe('true');
    }

    for (const active of [backdrop, dialog, portalHost]) {
      expect(active.hasAttribute('inert')).toBe(false);
      expect(active.getAttribute('aria-hidden')).toBeNull();
    }

    cleanup();

    for (const bg of [skipLink, appWrap, hubNav]) {
      expect(bg.hasAttribute('inert')).toBe(false);
      expect(bg.getAttribute('aria-hidden')).toBeNull();
    }
  });

  it('restores pre-existing inert and aria-hidden attributes on cleanup', () => {
    const preInert = createMockElement({ inert: '', 'aria-hidden': 'false' });
    const preHidden = createMockElement({ 'aria-hidden': 'true' });
    const cleanSibling = createMockElement();
    const backdrop = createMockElement();
    const dialog = createMockElement();

    const body = {
      children: [preInert, preHidden, cleanSibling, backdrop, dialog],
    };

    const cleanup = isolateBodySiblings(body, [dialog, backdrop]);

    expect(preInert.getAttribute('inert')).toBe('');
    expect(preInert.getAttribute('aria-hidden')).toBe('true');
    expect(preHidden.getAttribute('inert')).toBe('');
    expect(preHidden.getAttribute('aria-hidden')).toBe('true');
    expect(cleanSibling.getAttribute('inert')).toBe('');
    expect(cleanSibling.getAttribute('aria-hidden')).toBe('true');

    cleanup();

    expect(preInert.hasAttribute('inert')).toBe(true);
    expect(preInert.getAttribute('inert')).toBe('');
    expect(preInert.getAttribute('aria-hidden')).toBe('false');

    expect(preHidden.hasAttribute('inert')).toBe(false);
    expect(preHidden.getAttribute('aria-hidden')).toBe('true');

    expect(cleanSibling.hasAttribute('inert')).toBe(false);
    expect(cleanSibling.getAttribute('aria-hidden')).toBeNull();
  });
});

describe('Cross-locale link language attributes on legal and 404 pages', () => {
  it('LegalDocument.astro sets lang and hrefLang on the cross-locale link only', () => {
    const source = readFileSync('src/components/LegalDocument.astro', 'utf8');

    expect(source).toContain("const otherLocale: Locale = isKo ? 'en' : 'ko';");
    expect(source).toMatch(
      /<a\s+href=\{otherHref\}\s+hrefLang=\{otherLocale\}\s+lang=\{otherLocale\}>\{isKo \? 'English' : '한국어'\}<\/a>/,
    );
    expect(source).toMatch(/<a\s+href=\{homeHref\}>/);
    expect(source).not.toMatch(/<a[^>]*href=\{homeHref\}[^>]*\blang=/);
  });

  it('404.astro sets lang="ko" and hreflang="ko" on the Korean link only', () => {
    const source = readFileSync('src/pages/404.astro', 'utf8');

    expect(source).toMatch(
      /<a\s+href="\/ko\/"\s+lang="ko"\s+hreflang="ko">한국어 페이지<\/a>/,
    );
    expect(source).toContain('<a href="/">Back to today\'s verdict</a>');
    expect(source).not.toMatch(/<a[^>]*href="\/"[^>]*\blang=/);
  });
});
