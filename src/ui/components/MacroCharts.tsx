import { useEffect, useRef } from 'react';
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

function buildDotDatasets(dict: TranslationDictionary, dotChart: DotChartData): Array<Record<string, unknown>> {
  const datasets: Array<Record<string, unknown>> = [
    {
      label: dict.charts.officialDec,
      data: dotChart.dec,
      borderColor: '#1D3FBF',
      backgroundColor: '#1D3FBF',
      borderWidth: 3,
      pointBackgroundColor: '#FFFFFF',
      pointBorderColor: '#1D3FBF',
      pointBorderWidth: 2.5,
      pointRadius: 4.5,
      tension: 0.25,
    },
    {
      label: dict.charts.officialSep,
      data: dotChart.sep,
      borderColor: '#5B6B82',
      borderDash: [6, 5],
      backgroundColor: '#5B6B82',
      pointRadius: 3.5,
      tension: 0.25,
    },
  ];
  if (dotChart.custom) {
    datasets.push({
      label: dict.charts.customPath,
      data: dotChart.custom,
      borderColor: '#D92D20',
      backgroundColor: '#D92D20',
      pointBackgroundColor: '#FFFFFF',
      pointBorderColor: '#D92D20',
      pointBorderWidth: 2.5,
      pointRadius: 4.5,
      tension: 0.25,
    });
  }
  return datasets;
}

function buildCompareDatasets(dict: TranslationDictionary, compareChart: CompareChartData): Array<Record<string, unknown>> {
  return [
    { label: dict.charts.dotway, data: compareChart.dotway, backgroundColor: '#1D3FBF' },
    { label: dict.charts.traditional, data: compareChart.traditional, backgroundColor: '#5B6B82' },
  ];
}

export function MacroCharts({ dict, dotChart, compareChart, theme = 'light' }: Props) {
  const dotRef = useRef<HTMLCanvasElement | null>(null);
  const compareRef = useRef<HTMLCanvasElement | null>(null);
  const instancesRef = useRef<{ dot?: ChartInstanceLike; compare?: ChartInstanceLike }>({});
  const latestRef = useRef({ dict, dotChart, compareChart });

  useEffect(() => {
    latestRef.current = { dict, dotChart, compareChart };
  });

  // Create charts once per locale/theme (dataset labels are localized strings,
  // axis colors follow the color theme).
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
        Legend,
        Tooltip,
      );
      const tickColor = theme === 'dark' ? '#94A3B8' : '#5B6B82';
      const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.18)' : 'rgba(91, 107, 130, 0.16)';
      Chart.defaults.color = tickColor;
      Chart.defaults.plugins.legend.position = 'top';
      Chart.defaults.plugins.legend.align = 'end';
      Chart.defaults.plugins.legend.labels.boxWidth = 16;
      Chart.defaults.plugins.legend.labels.boxHeight = 6;
      Chart.defaults.plugins.legend.labels.padding = 14;
      Chart.defaults.plugins.legend.labels.font = { ...Chart.defaults.plugins.legend.labels.font, size: 11 };
      const latest = latestRef.current;
      const dot = new Chart(dotRef.current.getContext('2d') as CanvasRenderingContext2D, {
        type: 'line',
        data: { labels: latest.dotChart.labels, datasets: buildDotDatasets(latest.dict, latest.dotChart) as never },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { ticks: { color: tickColor, font: { size: 11 } }, grid: { color: gridColor }, border: { color: gridColor } },
            y: { suggestedMin: 2.5, suggestedMax: 5.5, ticks: { color: tickColor, font: { size: 11 }, callback: (v: string | number) => `${v}%` }, grid: { color: gridColor }, border: { color: gridColor } },
          },
        },
      }) as unknown as ChartInstanceLike;
      const compare = new Chart(compareRef.current.getContext('2d') as CanvasRenderingContext2D, {
        type: 'bar',
        data: { labels: latest.compareChart.labels, datasets: buildCompareDatasets(latest.dict, latest.compareChart) as never },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { ticks: { color: tickColor, font: { size: 11 }, maxRotation: 45, autoSkip: false }, grid: { color: gridColor }, border: { color: gridColor } },
            y: { beginAtZero: true, ticks: { color: tickColor, font: { size: 11 }, callback: (v: string | number) => `${v}%` }, grid: { color: gridColor }, border: { color: gridColor } },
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
  }, [dict, theme]);

  // Data changes (slider drags, allocation shifts) update charts in place
  // instead of destroying and re-creating them on every render.
  useEffect(() => {
    const { dot, compare } = instancesRef.current;
    if (!dot || !compare) return;
    dot.data.labels = dotChart.labels;
    dot.data.datasets = buildDotDatasets(dict, dotChart);
    dot.update();
    compare.data.labels = compareChart.labels;
    compare.data.datasets = buildCompareDatasets(dict, compareChart);
    compare.update();
  }, [dict, dotChart, compareChart]);

  return (
    <section className="card" aria-label={dict.charts.dotTitle}>
      <div className="chart-grid">
        <div>
          <h2>{dict.charts.dotTitle}</h2>
          <div className="chart-box">
            <canvas ref={dotRef} role="img" aria-label={dict.charts.dotTitle}>
              {dict.charts.dotTitle}: {dotChart.dec.join(', ')}
            </canvas>
          </div>
        </div>
        <div>
          <h2>{dict.charts.compareTitle}</h2>
          <div className="chart-box">
            <canvas ref={compareRef} role="img" aria-label={dict.charts.compareTitle}>
              {dict.charts.compareTitle}: {compareChart.dotway.join(', ')}
            </canvas>
          </div>
        </div>
      </div>
    </section>
  );
}
