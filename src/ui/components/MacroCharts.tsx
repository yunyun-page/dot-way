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

interface ChartInstanceLike {
  data: { labels?: string[]; datasets: Array<Record<string, unknown>> };
  update: () => void;
  destroy: () => void;
}

interface ChartAreaContext {
  chart: {
    ctx: CanvasRenderingContext2D;
    chartArea?: { top: number; bottom: number };
  };
}

/* Soft blue area wash under the official dot path (scriptable gradient). */
function dotAreaFill(context: ChartAreaContext): string | CanvasGradient {
  const { ctx, chartArea } = context.chart;
  if (!chartArea) return 'rgba(29, 78, 216, 0.08)';
  const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  gradient.addColorStop(0, 'rgba(29, 78, 216, 0.20)');
  gradient.addColorStop(1, 'rgba(29, 78, 216, 0.02)');
  return gradient;
}

function buildDotDatasets(dict: TranslationDictionary, dotChart: DotChartData): Array<Record<string, unknown>> {
  const datasets: Array<Record<string, unknown>> = [
    {
      label: dict.charts.officialDec,
      data: dotChart.dec,
      borderColor: '#1D4ED8',
      backgroundColor: dotAreaFill,
      fill: true,
      borderWidth: 2.5,
      pointBackgroundColor: '#FFFFFF',
      pointBorderColor: '#1D4ED8',
      pointBorderWidth: 2.5,
      pointRadius: 4.5,
      pointHoverRadius: 6,
      tension: 0.3,
    },
    {
      label: dict.charts.officialSep,
      data: dotChart.sep,
      borderColor: '#94A3B8',
      borderDash: [6, 5],
      backgroundColor: 'rgba(148, 163, 184, 0)',
      pointBackgroundColor: '#94A3B8',
      pointRadius: 3,
      tension: 0.3,
    },
  ];
  if (dotChart.custom) {
    datasets.push({
      label: dict.charts.customPath,
      data: dotChart.custom,
      borderColor: '#DC2626',
      backgroundColor: '#DC2626',
      pointBackgroundColor: '#FFFFFF',
      pointBorderColor: '#DC2626',
      pointBorderWidth: 2.5,
      pointRadius: 4.5,
      tension: 0.3,
    });
  }
  return datasets;
}

function buildCompareDatasets(
  dict: TranslationDictionary,
  compareChart: CompareChartData,
  theme: 'light' | 'dark',
): Array<Record<string, unknown>> {
  return [
    { label: dict.charts.dotway, data: compareChart.dotway, backgroundColor: '#1D4ED8', borderRadius: 6, borderSkipped: 'start', maxBarThickness: 34 },
    {
      label: dict.charts.traditional,
      data: compareChart.traditional,
      backgroundColor: theme === 'dark' ? '#64748B' : '#C3CAD6',
      borderRadius: 6,
      borderSkipped: 'start',
      maxBarThickness: 34,
    },
  ];
}

export function MacroCharts({ dict, dotChart, compareChart, theme = 'light' }: Props) {
  const dotRef = useRef<HTMLCanvasElement | null>(null);
  const compareRef = useRef<HTMLCanvasElement | null>(null);
  const instancesRef = useRef<{ dot?: ChartInstanceLike; compare?: ChartInstanceLike }>({});
  const latestRef = useRef({ dict, dotChart, compareChart, theme });

  useEffect(() => {
    latestRef.current = { dict, dotChart, compareChart, theme };
  });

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

  // Create charts once per locale/theme/breakpoint (dataset labels are localized
  // strings, axis colors follow the color theme).
  // Explicit registration keeps unused chart.js controllers/scales out of the bundle.
  useEffect(() => {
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
      const tickColor = theme === 'dark' ? '#94A3B8' : '#64748B';
      const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.06)';
      Chart.defaults.color = tickColor;
      Chart.defaults.plugins.legend.position = 'top';
      Chart.defaults.plugins.legend.align = 'end';
      Chart.defaults.plugins.legend.labels.boxWidth = 16;
      Chart.defaults.plugins.legend.labels.boxHeight = 6;
      Chart.defaults.plugins.legend.labels.padding = 16;
      Chart.defaults.plugins.legend.labels.usePointStyle = true;
      Chart.defaults.plugins.legend.labels.pointStyle = 'rectRounded';
      Chart.defaults.plugins.legend.labels.font = { ...Chart.defaults.plugins.legend.labels.font, size: 11.5 };
      const latest = latestRef.current;
      const dot = new Chart(dotRef.current.getContext('2d') as CanvasRenderingContext2D, {
        type: 'line',
        data: { labels: latest.dotChart.labels, datasets: buildDotDatasets(latest.dict, latest.dotChart) as never },
        options: {
          responsive: true,
          maintainAspectRatio: false,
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
        data: { labels: latest.compareChart.labels, datasets: buildCompareDatasets(latest.dict, latest.compareChart, theme) as never },
        options: {
          responsive: true,
          maintainAspectRatio: false,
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
  }, [dict, theme, narrow]);

  // Data changes (slider drags, allocation shifts) update charts in place
  // instead of destroying and re-creating them on every render.
  useEffect(() => {
    const { dot, compare } = instancesRef.current;
    if (!dot || !compare) return;
    dot.data.labels = dotChart.labels;
    dot.data.datasets = buildDotDatasets(dict, dotChart);
    dot.update();
    compare.data.labels = compareChart.labels;
    compare.data.datasets = buildCompareDatasets(dict, compareChart, theme);
    compare.update();
  }, [dict, dotChart, compareChart, theme]);

  return (
    <div className="chart-grid">
      <section className="card chart-card" aria-label={dict.charts.dotTitle}>
        <h2>{dict.charts.dotTitle}</h2>
        <div className="chart-box">
          <canvas ref={dotRef} role="img" aria-label={dict.charts.dotTitle}>
            {dict.charts.dotTitle}: {dotChart.dec.join(', ')}
          </canvas>
        </div>
      </section>
      <section className="card chart-card" aria-label={dict.charts.compareTitle}>
        <h2>{dict.charts.compareTitle}</h2>
        <div className="chart-box">
          <canvas ref={compareRef} role="img" aria-label={dict.charts.compareTitle}>
            {dict.charts.compareTitle}: {compareChart.dotway.join(', ')}
          </canvas>
        </div>
      </section>
    </div>
  );
}
