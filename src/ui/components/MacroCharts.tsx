import { useEffect, useRef, useState } from 'react';
import type { TranslationDictionary } from '../../i18n/types';

export interface DotChartData {
  labels: string[];
  dec: number[];
  sep: number[];
  custom: number[] | null;
}

export interface CompareChartData {
  labels: string[];
  dotway: number[];
  traditional: number[];
}

interface Props {
  dict: TranslationDictionary;
  dotChart: DotChartData;
  compareChart: CompareChartData;
  theme?: 'light' | 'dark';
}

interface ChartScaleOptions {
  ticks?: { color?: string };
  border?: { color?: string };
  grid?: { color?: string };
}

interface ChartInstanceLike {
  data: { labels?: string[]; datasets: Array<Record<string, unknown>> };
  options?: { scales?: { x?: ChartScaleOptions; y?: ChartScaleOptions } };
  update: () => void;
  destroy: () => void;
}

interface ChartDefaultsLike {
  defaults: { color: string };
}

let chartRegistered = false;

interface ChartAreaContext {
  chart: {
    ctx: CanvasRenderingContext2D;
    chartArea?: { top: number; bottom: number };
  };
}

export interface ChartPalette {
  dec: string;
  decAreaStart: string;
  decAreaEnd: string;
  decAreaFallback: string;
  sep: string;
  custom: string;
  dotway: string;
  traditional: string;
  pointFill: string;
  tick: string;
  grid: string;
}

/* Aligned with src/ui/tokens/theme.css tokens so every series meets >= 3:1
   non-text contrast (WCAG 2.2 SC 1.4.11) against --card (#FFFFFF / #111827). */
export function getChartColors(theme: 'light' | 'dark'): ChartPalette {
  if (theme === 'dark') {
    return {
      dec: '#3B82F6', // --brand (4.82:1 on #111827)
      decAreaStart: 'rgba(59, 130, 246, 0.24)',
      decAreaEnd: 'rgba(59, 130, 246, 0.02)',
      decAreaFallback: 'rgba(59, 130, 246, 0.10)',
      sep: '#94A3B8', // --faint (6.92:1 on #111827)
      custom: '#F87171', // --loss (6.41:1 on #111827)
      dotway: '#3B82F6', // --brand (4.82:1 on #111827)
      traditional: '#94A3B8', // --faint (6.92:1 on #111827)
      pointFill: '#111827', // --card
      tick: '#94A3B8',
      grid: 'rgba(148, 163, 184, 0.16)',
    };
  }
  return {
    dec: '#1D4ED8', // --brand (6.70:1 on #FFFFFF)
    decAreaStart: 'rgba(29, 78, 216, 0.20)',
    decAreaEnd: 'rgba(29, 78, 216, 0.02)',
    decAreaFallback: 'rgba(29, 78, 216, 0.08)',
    sep: '#64748B', // --faint (4.76:1 on #FFFFFF)
    custom: '#DC2626', // --loss-solid (4.83:1 on #FFFFFF)
    dotway: '#1D4ED8', // --brand (6.70:1 on #FFFFFF)
    traditional: '#64748B', // --seg-cash (4.76:1 on #FFFFFF)
    pointFill: '#FFFFFF', // --card
    tick: '#64748B',
    grid: 'rgba(15, 23, 42, 0.06)',
  };
}

function formatRatePct(value: number): string {
  const fixed3 = value.toFixed(3);
  return `${fixed3.endsWith('0') ? value.toFixed(2) : fixed3}%`;
}

function formatWeightPct(value: number): string {
  return `${value}%`;
}

export function buildDotSummary(dict: TranslationDictionary, dotChart: DotChartData): string {
  const formatSeries = (label: string, values: number[]) =>
    `${label}: ${dotChart.labels.map((period, i) => `${period} ${formatRatePct(values[i] ?? 0)}`).join(', ')}`;
  const parts = [
    formatSeries(dict.charts.officialDec, dotChart.dec),
    formatSeries(dict.charts.officialSep, dotChart.sep),
  ];
  if (dotChart.custom) {
    parts.push(formatSeries(dict.charts.customPath, dotChart.custom));
  }
  return `${parts.join('. ')}.`;
}

export function buildCompareSummary(dict: TranslationDictionary, compareChart: CompareChartData): string {
  const items = compareChart.labels.map(
    (label, i) =>
      `${label} ${formatWeightPct(compareChart.dotway[i] ?? 0)} ${dict.charts.vsSeparator} ${formatWeightPct(compareChart.traditional[i] ?? 0)}`,
  );
  return `${dict.charts.dotway} ${dict.charts.vsSeparator} ${dict.charts.traditional}: ${items.join(', ')}.`;
}

/* Soft blue area wash under the official dot path (scriptable gradient). */
function createDotAreaFill(palette: ChartPalette) {
  return (context: ChartAreaContext): string | CanvasGradient => {
    const { ctx, chartArea } = context.chart;
    if (!chartArea) return palette.decAreaFallback;
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    gradient.addColorStop(0, palette.decAreaStart);
    gradient.addColorStop(1, palette.decAreaEnd);
    return gradient;
  };
}

export function buildDotDatasets(
  dict: TranslationDictionary,
  dotChart: DotChartData,
  theme: 'light' | 'dark' = 'light',
): Array<Record<string, unknown>> {
  const palette = getChartColors(theme);
  const datasets: Array<Record<string, unknown>> = [
    {
      label: dict.charts.officialDec,
      data: dotChart.dec,
      borderColor: palette.dec,
      backgroundColor: createDotAreaFill(palette),
      fill: true,
      borderWidth: 2.5,
      pointBackgroundColor: palette.pointFill,
      pointBorderColor: palette.dec,
      pointBorderWidth: 2.5,
      pointRadius: 4.5,
      pointHoverRadius: 6,
      tension: 0.3,
    },
    {
      label: dict.charts.officialSep,
      data: dotChart.sep,
      borderColor: palette.sep,
      borderDash: [6, 5],
      backgroundColor: 'rgba(148, 163, 184, 0)',
      pointBackgroundColor: palette.sep,
      pointRadius: 3,
      tension: 0.3,
    },
  ];
  if (dotChart.custom) {
    datasets.push({
      label: dict.charts.customPath,
      data: dotChart.custom,
      borderColor: palette.custom,
      backgroundColor: palette.custom,
      pointBackgroundColor: palette.pointFill,
      pointBorderColor: palette.custom,
      pointBorderWidth: 2.5,
      pointRadius: 4.5,
      tension: 0.3,
    });
  }
  return datasets;
}

export function buildCompareDatasets(
  dict: TranslationDictionary,
  compareChart: CompareChartData,
  theme: 'light' | 'dark' = 'light',
): Array<Record<string, unknown>> {
  const palette = getChartColors(theme);
  return [
    {
      label: dict.charts.dotway,
      data: compareChart.dotway,
      backgroundColor: palette.dotway,
      borderRadius: 6,
      borderSkipped: 'start',
      maxBarThickness: 34,
    },
    {
      label: dict.charts.traditional,
      data: compareChart.traditional,
      backgroundColor: palette.traditional,
      borderRadius: 6,
      borderSkipped: 'start',
      maxBarThickness: 34,
    },
  ];
}

export function MacroCharts({ dict, dotChart, compareChart, theme = 'light' }: Props) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLCanvasElement | null>(null);
  const compareRef = useRef<HTMLCanvasElement | null>(null);
  const instancesRef = useRef<{ dot?: ChartInstanceLike; compare?: ChartInstanceLike }>({});
  const chartClassRef = useRef<ChartDefaultsLike | null>(null);
  const latestRef = useRef({ dict, dotChart, compareChart, theme });
  const [inView, setInView] = useState(
    () => typeof window !== 'undefined' && typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    latestRef.current = { dict, dotChart, compareChart, theme };
  });

  useEffect(() => {
    if (inView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const target = gridRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [inView]);

  // Recreate charts when crossing the 640px breakpoint (x-tick rotation for the
  // compare chart is chosen at creation; a plain resize would keep stale options).
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const onChange = (e: MediaQueryListEvent) => setNarrow(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Load chart.js lazily when the chart container approaches the viewport, and
  // recreate only when crossing the narrow breakpoint or unmounting.
  // Explicit registration keeps unused chart.js controllers/scales out of the bundle.
  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    (async () => {
      // Named destructuring lets the bundler tree-shake unused chart.js
      // controllers/scales (chart.js/auto ships the full library).
      const {
        Chart,
        CategoryScale,
        LinearScale,
        LineController,
        BarController,
        PointElement,
        LineElement,
        BarElement,
        Filler,
        Legend,
        Tooltip,
      } = await import('chart.js');
      if (cancelled || !dotRef.current || !compareRef.current) return;
      if (!chartRegistered) {
        Chart.register(
          CategoryScale,
          LinearScale,
          LineController,
          BarController,
          PointElement,
          LineElement,
          BarElement,
          Filler,
          Legend,
          Tooltip,
        );
        chartRegistered = true;
      }
      chartClassRef.current = Chart as unknown as ChartDefaultsLike;
      const latest = latestRef.current;
      const palette = getChartColors(latest.theme);
      const tickColor = palette.tick;
      const gridColor = palette.grid;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const animation = reduceMotion ? false : { duration: 300 };
      Chart.defaults.color = tickColor;
      Chart.defaults.plugins.legend.position = 'top';
      Chart.defaults.plugins.legend.align = 'end';
      Chart.defaults.plugins.legend.labels.boxWidth = 16;
      Chart.defaults.plugins.legend.labels.boxHeight = 6;
      Chart.defaults.plugins.legend.labels.padding = 16;
      Chart.defaults.plugins.legend.labels.usePointStyle = true;
      Chart.defaults.plugins.legend.labels.pointStyle = 'rectRounded';
      Chart.defaults.plugins.legend.labels.font = { ...Chart.defaults.plugins.legend.labels.font, size: 11.5 };
      const dot = new Chart(dotRef.current.getContext('2d') as CanvasRenderingContext2D, {
        type: 'line',
        data: { labels: latest.dotChart.labels, datasets: buildDotDatasets(latest.dict, latest.dotChart, latest.theme) as never },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation,
          layout: { padding: { top: 10, right: 16, bottom: 12, left: 6 } },
          scales: {
            x: {
              ticks: { color: tickColor, font: { size: 11.5 }, maxRotation: 0, autoSkip: false, padding: 8 },
              grid: { display: false },
              border: { color: gridColor },
            },
            y: {
              suggestedMin: 2.5,
              suggestedMax: 5.5,
              ticks: { color: tickColor, font: { size: 11.5 }, padding: 8, callback: (v: string | number) => `${v}%` },
              grid: { color: gridColor, drawTicks: false },
              border: { display: false, dash: [3, 4] },
            },
          },
        },
      }) as unknown as ChartInstanceLike;
      const compare = new Chart(compareRef.current.getContext('2d') as CanvasRenderingContext2D, {
        type: 'bar',
        data: { labels: latest.compareChart.labels, datasets: buildCompareDatasets(latest.dict, latest.compareChart, latest.theme) as never },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation,
          layout: { padding: { top: 10, right: 14, bottom: narrow ? 20 : 12, left: 6 } },
          scales: {
            x: {
              ticks: {
                color: tickColor,
                font: { size: 11.5 },
                maxRotation: narrow ? 42 : 0,
                minRotation: narrow ? 42 : 0,
                autoSkip: false,
                padding: 8,
              },
              grid: { display: false },
              border: { color: gridColor },
            },
            y: {
              beginAtZero: true,
              suggestedMax: 44,
              ticks: { color: tickColor, font: { size: 11.5 }, padding: 8, callback: (v: string | number) => `${v}%` },
              grid: { color: gridColor, drawTicks: false },
              border: { display: false, dash: [3, 4] },
            },
          },
        },
      }) as unknown as ChartInstanceLike;
      instancesRef.current = { dot, compare };
    })();
    return () => {
      cancelled = true;
      instancesRef.current.dot?.destroy();
      instancesRef.current.compare?.destroy();
      instancesRef.current = {};
    };
  }, [inView, narrow]);

  // Data and theme changes update charts in place instead of destroying and
  // re-creating canvases on every drag or toggle.
  useEffect(() => {
    const { dot, compare } = instancesRef.current;
    if (!dot || !compare) return;
    const palette = getChartColors(theme);
    if (chartClassRef.current) chartClassRef.current.defaults.color = palette.tick;
    for (const instance of [dot, compare]) {
      const scales = instance.options?.scales;
      if (scales?.x?.ticks) scales.x.ticks.color = palette.tick;
      if (scales?.x?.border) scales.x.border.color = palette.grid;
      if (scales?.y?.ticks) scales.y.ticks.color = palette.tick;
      if (scales?.y?.grid) scales.y.grid.color = palette.grid;
    }
    dot.data.labels = dotChart.labels;
    dot.data.datasets = buildDotDatasets(dict, dotChart, theme);
    dot.update();
    compare.data.labels = compareChart.labels;
    compare.data.datasets = buildCompareDatasets(dict, compareChart, theme);
    compare.update();
  }, [dict, dotChart, compareChart, theme]);

  const dotSummaryId = 'dw-dot-chart-summary';
  const compareSummaryId = 'dw-compare-chart-summary';
  const dotSummary = buildDotSummary(dict, dotChart);
  const compareSummary = buildCompareSummary(dict, compareChart);

  return (
    <div ref={gridRef} className="chart-grid">
      <section className="card chart-card" aria-label={dict.charts.dotTitle}>
        <h2>{dict.charts.dotTitle}</h2>
        <div className="chart-box">
          <canvas
            ref={dotRef}
            role="img"
            aria-label={dict.charts.dotTitle}
            aria-describedby={dotSummaryId}
          />
        </div>
        <p id={dotSummaryId} className="sr-only">
          {dotSummary}
        </p>
        <details className="faq chart-disclosure">
          <summary>{dict.charts.dotTableToggle}</summary>
          <div className="table-scroll">
            <table className="chart-data-table">
              <caption className="sr-only">{dict.charts.dotTableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{dict.charts.colPeriod}</th>
                  <th scope="col">{dict.charts.officialDec}</th>
                  <th scope="col">{dict.charts.officialSep}</th>
                  {dotChart.custom ? <th scope="col">{dict.charts.customPath}</th> : null}
                </tr>
              </thead>
              <tbody>
                {dotChart.labels.map((period, index) => (
                  <tr key={period}>
                    <th scope="row">{period}</th>
                    <td className="num">{formatRatePct(dotChart.dec[index] ?? 0)}</td>
                    <td className="num">{formatRatePct(dotChart.sep[index] ?? 0)}</td>
                    {dotChart.custom ? <td className="num">{formatRatePct(dotChart.custom[index] ?? 0)}</td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <section className="card chart-card" aria-label={dict.charts.compareTitle}>
        <h2>{dict.charts.compareTitle}</h2>
        <div className="chart-box">
          <canvas
            ref={compareRef}
            role="img"
            aria-label={dict.charts.compareTitle}
            aria-describedby={compareSummaryId}
          />
        </div>
        <p id={compareSummaryId} className="sr-only">
          {compareSummary}
        </p>
        <details className="faq chart-disclosure">
          <summary>{dict.charts.compareTableToggle}</summary>
          <div className="table-scroll">
            <table className="chart-data-table">
              <caption className="sr-only">{dict.charts.compareTableCaption}</caption>
              <thead>
                <tr>
                  <th scope="col">{dict.charts.colCategory}</th>
                  <th scope="col">{dict.charts.dotway}</th>
                  <th scope="col">{dict.charts.traditional}</th>
                </tr>
              </thead>
              <tbody>
                {compareChart.labels.map((category, index) => (
                  <tr key={category}>
                    <th scope="row">{category}</th>
                    <td className="num">{formatWeightPct(compareChart.dotway[index] ?? 0)}</td>
                    <td className="num">{formatWeightPct(compareChart.traditional[index] ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>
  );
}
