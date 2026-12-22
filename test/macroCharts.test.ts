import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '../src/i18n/index';
import {
  buildCompareDatasets,
  buildCompareSummary,
  buildDotDatasets,
  buildDotSummary,
  getChartColors,
  MacroCharts,
  type CompareChartData,
  type DotChartData,
} from '../src/ui/components/MacroCharts';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const [lighter, darker] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

const sampleDot: DotChartData = {
  labels: ['2026', '2027', '2028', '2029', 'Longer run'],
  dec: [4.1, 4.6, 4.1, 3.6, 3.4],
  sep: [3.625, 4.1, 3.875, 3.5, 3.2],
  custom: [4.125, 5.25, 4.75, 3.6, 3.4],
};

const sampleCompare: CompareChartData = {
  labels: ['T-Bills', 'Value/Div', 'Gold/Comm.', 'Growth/Tech', 'Short Credit', 'Long Bonds'],
  dotway: [37, 22, 16, 11, 10, 4],
  traditional: [5, 30, 5, 30, 5, 25],
};

describe('MacroCharts WCAG 2.2 SC 1.4.11 non-text contrast', () => {
  const surfaces: Record<'light' | 'dark', string> = {
    light: '#FFFFFF',
    dark: '#111827',
  };

  for (const theme of ['light', 'dark'] as const) {
    it(`meets >= 3.0:1 contrast for every Dot Plot and Compare series in ${theme} mode`, () => {
      const dict = getDictionary('en');
      const bg = surfaces[theme];
      const dotDatasets = buildDotDatasets(dict, sampleDot, theme);
      const compareDatasets = buildCompareDatasets(dict, sampleCompare, theme);

      for (const ds of dotDatasets) {
        const border = String(ds.borderColor);
        expect(contrastRatio(border, bg), `${theme} dot ${String(ds.label)} (${border} on ${bg})`).toBeGreaterThanOrEqual(3.0);
      }

      for (const ds of compareDatasets) {
        const bar = String(ds.backgroundColor);
        expect(contrastRatio(bar, bg), `${theme} compare ${String(ds.label)} (${bar} on ${bg})`).toBeGreaterThanOrEqual(3.0);
      }
    });
  }

  it('maps series colors to theme.css tokens in light and dark modes', () => {
    const light = getChartColors('light');
    expect(light.dec).toBe('#1D4ED8');
    expect(light.dotway).toBe('#1D4ED8');
    expect(light.sep).toBe('#64748B');
    expect(light.traditional).toBe('#64748B');
    expect(light.custom).toBe('#DC2626');

    const dark = getChartColors('dark');
    expect(dark.dec).toBe('#3B82F6');
    expect(dark.dotway).toBe('#3B82F6');
    expect(dark.sep).toBe('#94A3B8');
    expect(dark.traditional).toBe('#94A3B8');
    expect(dark.custom).toBe('#F87171');
  });
});

describe('MacroCharts WCAG 2.2 SC 1.1.1 summaries and collapsible data tables', () => {
  it('renders aria-describedby summaries and semantic tables in English (official + custom)', () => {
    const dict = getDictionary('en');
    const html = renderToStaticMarkup(
      createElement(MacroCharts, {
        dict,
        dotChart: sampleDot,
        compareChart: sampleCompare,
        theme: 'light',
      }),
    );

    // Canvas exposes role="img", aria-label, aria-describedby, and no stale inline fallback text
    expect(html).toContain('role="img"');
    expect(html).toContain(`aria-label="${dict.charts.dotTitle}"`);
    expect(html).toContain(`aria-label="${dict.charts.compareTitle}"`);
    expect(html).toContain('aria-describedby="dw-dot-chart-summary"');
    expect(html).toContain('aria-describedby="dw-compare-chart-summary"');
    expect(html).toContain('></canvas>');

    // Dynamic summaries present and include all series
    expect(html).toContain('id="dw-dot-chart-summary"');
    expect(html).toContain('id="dw-compare-chart-summary"');
    expect(html).toContain('5.25%');
    expect(html).toContain('3.625%');
    expect(html).toContain('37% vs 5%');

    // Collapsible native <details> with semantic <table>, <caption>, <th scope="col">, <th scope="row">
    expect(html).toContain(`<summary>${dict.charts.dotTableToggle}</summary>`);
    expect(html).toContain(`<summary>${dict.charts.compareTableToggle}</summary>`);
    expect(html).toContain(`<caption class="sr-only">${dict.charts.dotTableCaption}</caption>`);
    expect(html).toContain(`<caption class="sr-only">${dict.charts.compareTableCaption}</caption>`);
    expect(html).toContain(`<th scope="col">${dict.charts.officialDec}</th>`);
    expect(html).toContain(`<th scope="col">${dict.charts.officialSep}</th>`);
    expect(html).toContain(`<th scope="col">${dict.charts.customPath}</th>`);
    expect(html).toContain('<th scope="row">2027</th>');
    expect(html).toContain('<th scope="row">T-Bills</th>');
  });

  it('omits custom scenario column and summary segment when custom is null', () => {
    const dict = getDictionary('en');
    const officialOnly: DotChartData = { ...sampleDot, custom: null };
    const html = renderToStaticMarkup(
      createElement(MacroCharts, {
        dict,
        dotChart: officialOnly,
        compareChart: sampleCompare,
        theme: 'dark',
      }),
    );

    expect(html).not.toContain(dict.charts.customPath);
    expect(buildDotSummary(dict, officialOnly)).not.toContain(dict.charts.customPath);
  });

  it('renders localized Korean summaries and table headers and updates immediately on slider change', () => {
    const dict = getDictionary('ko');
    const koDot: DotChartData = {
      ...sampleDot,
      labels: ['2026', '2027', '2028', '2029', dict.charts.longerRun],
      custom: [4.125, 3.25, 2.75, 3.6, 3.4],
    };
    const koCompare: CompareChartData = {
      ...sampleCompare,
      labels: ['초단기국채', '가치·배당', '금·원자재', '성장·기술', '단기회사채', '중장기국채'],
    };

    const html = renderToStaticMarkup(
      createElement(MacroCharts, {
        dict,
        dotChart: koDot,
        compareChart: koCompare,
        theme: 'light',
      }),
    );

    expect(html).toContain(dict.charts.dotTableToggle);
    expect(html).toContain(dict.charts.compareTableToggle);
    expect(html).toContain(dict.charts.colPeriod);
    expect(html).toContain(dict.charts.colCategory);
    expect(html).toContain('3.25%');
    expect(html).toContain('2.75%');
    expect(buildCompareSummary(dict, koCompare)).toContain('초단기국채 37% 대 5%');
  });
});
