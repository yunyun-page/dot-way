import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import latest from '../src/config/macroSnapshots/latest.json';
import latestBrief from '../src/config/macroSnapshots/latestBrief.json';
import {
  parseMarketBrief,
  shouldRegenerateBrief,
  validateBriefNumberGrounding,
} from '../src/services/briefService';
import {
  buildSnapshotFromValues,
  fetchMacroSnapshot,
  type MacroSnapshot,
} from '../src/services/macroFeedService';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, '');
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const channels = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function blendRgbaOverHex(fg: [number, number, number], alpha: number, bgHex: string): string {
  const bg = hexToRgb(bgHex);
  const mixed = fg.map((channel, i) => Math.round(channel * alpha + bg[i]! * (1 - alpha)));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

describe('DotWay deterministic eval regression suite', () => {
  it('eval-brief-01: committed brief numbers are grounded in snapshot and hallucinations are flagged', () => {
    const snapshot = latest as MacroSnapshot;
    const brief = parseMarketBrief(latestBrief);

    const committed = validateBriefNumberGrounding(brief.locales, snapshot);
    expect(committed).toEqual({ valid: true, ungroundedNumbers: [] });

    const hallucinated = validateBriefNumberGrounding(
      {
        en: { ...brief.locales.en, watchToday: 'Treasury 10Y could surge to 9.99% next week.' },
        ko: brief.locales.ko,
      },
      snapshot,
    );
    expect(hallucinated.valid).toBe(false);
    expect(hallucinated.ungroundedNumbers).toContain('9.99');
  });

  it('eval-brief-02: unchanged live snapshots skip brief regeneration and keep observation asOfDate', async () => {
    const brief = parseMarketBrief(latestBrief);
    expect(shouldRegenerateBrief({ snapshotChanged: false, existingBrief: brief })).toBe(false);
    expect(shouldRegenerateBrief({ snapshotChanged: true, existingBrief: brief })).toBe(true);
    expect(
      shouldRegenerateBrief({
        snapshotChanged: false,
        existingBrief: { ...brief, modelUsed: 'rule_fallback' },
      }),
    ).toBe(true);
    expect(
      shouldRegenerateBrief({ snapshotChanged: false, existingBrief: brief, forceBrief: true }),
    ).toBe(true);

    const liveBase = latest as MacroSnapshot;
    const unchanged = buildSnapshotFromValues(
      {
        fedFundsLower: liveBase.fedFunds.lower,
        fedFundsUpper: liveBase.fedFunds.upper,
        dotPlotByYear: {
          2026: liveBase.dotPlot.y2026,
          2027: liveBase.dotPlot.y2027,
          2028: liveBase.dotPlot.y2028,
          2029: liveBase.dotPlot.y2029,
        },
        fedFundsLongerRun: liveBase.dotPlot.longerRun,
        treasury2Y: liveBase.treasuryYields.y2,
        treasury10Y: liveBase.treasuryYields.y10,
        treasury20Y: liveBase.treasuryYields.y20,
        sp500: liveBase.marketIndices.sp500,
        vix: liveBase.marketIndices.vix,
        macroByYear: {
          pce: { 2026: liveBase.macro.pce2026, 2027: liveBase.macro.pce2027 },
          corePce: { 2026: liveBase.macro.corePce2026, 2027: liveBase.macro.corePce2027 },
          gdp: { 2026: liveBase.macro.gdp2026, 2027: liveBase.macro.gdp2027 },
        },
      },
      liveBase,
      '2099-01-03',
    );
    expect(unchanged.asOfDate).toBe(liveBase.asOfDate);

    const fetchFn = (async (url: string) => {
      const id = new URL(url).searchParams.get('series_id') ?? '';
      if (id === 'DGS10') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            observations: [{ date: '2026-12-28', value: '5.11' }],
          }),
        };
      }
      if (id === 'SP500') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            observations: [{ date: '2026-12-29', value: '7401.2' }],
          }),
        };
      }
      return { ok: true, status: 200, json: async () => ({ observations: [] }) };
    }) as unknown as typeof fetch;
    const fetched = await fetchMacroSnapshot({
      apiKey: 'test',
      fallback: liveBase,
      fetchFn,
      asOfDate: '2026-12-31',
    });
    expect(fetched.asOfDate).toBe('2026-12-29');
  });

  it('eval-ci-03: check-dist verifies seg-cash/seg-eq/seg-hedge sum to 100 instead of loose /37%/', () => {
    const script = readFileSync('scripts/check-dist.mjs', 'utf8');
    expect(script).not.toContain('/37%/');
    expect(script).toContain('seg-cash num');
    expect(script).toContain('seg-eq num');
    expect(script).toContain('seg-hedge num');
    expect(script).toContain('cash + eq + hedge !== 100');
  });

  it('eval-arch-04: check-arch blocks standalone astro: and @astrojs/ imports in src/services', () => {
    const checkArchPath = resolve('scripts/check-arch.mjs');
    for (const badImport of ['astro:content', '@astrojs/react']) {
      const dir = mkdtempSync(join(tmpdir(), 'dotway-arch-'));
      try {
        mkdirSync(join(dir, 'src/core/quant'), { recursive: true });
        mkdirSync(join(dir, 'src/ui/components'), { recursive: true });
        mkdirSync(join(dir, 'src/ui/store'), { recursive: true });
        mkdirSync(join(dir, 'src/services'), { recursive: true });
        writeFileSync(
          join(dir, 'src/services/dummyService.ts'),
          `import { something } from '${badImport}';\nexport { something };\n`,
        );
        const result = spawnSync(process.execPath, [checkArchPath], {
          cwd: dir,
          encoding: 'utf8',
        });
        expect(result.status, badImport).toBe(1);
        expect(result.stderr, badImport).toContain(`forbidden import "${badImport}"`);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it('eval-a11y-05: .verdict-caveat color meets WCAG AA (>= 4.5:1) against dark hero surfaces', () => {
    const css = readFileSync('src/ui/tokens/theme.css', 'utf8');
    const rule = css.match(/\.verdict-caveat\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    const colorMatch = rule![1]!.match(/color:\s*(#[0-9a-fA-F]{6})/);
    expect(colorMatch, '.verdict-caveat must use an explicit light hex color for dark hero').not.toBeNull();
    const fg = colorMatch![1]!;

    const baseHeroStops = ['#0B1220', '#111827', '#0F172A'];
    const indigoGlowPeaks = baseHeroStops.map((stop) => blendRgbaOverHex([99, 102, 241], 0.38, stop));
    for (const bg of [...baseHeroStops, ...indigoGlowPeaks]) {
      expect(contrastRatio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
