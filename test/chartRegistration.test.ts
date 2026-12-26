import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync('src/ui/components/MacroCharts.tsx', 'utf8');

function registeredNames(): string[] {
  const match = src.match(/Chart\.register\(([^)]*)\)/);
  expect(match, 'MacroCharts must call Chart.register(...)').toBeTruthy();
  return (match?.[1] ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .sort();
}

describe('MacroCharts explicit Chart.js registration covers every used feature', () => {
  it('registers exactly the components its chart configs use', () => {
    // Config facts this mapping is derived from (asserted, not assumed):
    expect(src).toContain("type: 'line'"); // → LineController + LineElement + PointElement
    expect(src).toContain("type: 'bar'"); // → BarController + BarElement
    expect(src).toContain('scales:'); // y axis → LinearScale
    expect(src).toContain('labels:'); // category x axis (Chart.js default for labels) → CategoryScale
    expect(src).toContain('label:'); // dataset labels render via default Legend plugin
    expect(src).toContain('fill: true'); // area wash under the official path → Filler
    // Decimation is registered for the conditional large-series scaffold
    // (buildDecimationOptions); inactive for the current 5–19 point charts.
    expect(registeredNames()).toEqual([
      'BarController',
      'BarElement',
      'CategoryScale',
      'Decimation',
      'Filler',
      'Legend',
      'LineController',
      'LineElement',
      'LinearScale',
      'PointElement',
      'Tooltip',
    ]);
  });

  it('wires decimation conditionally and uses no other unregistered plugin/element', () => {
    // A plugins.title config would need Title; none is configured (titles are HTML <h2>).
    expect(src).not.toMatch(/\bTitle\b/);
    // Decimation must stay threshold-gated: disabled for small series.
    expect(src).toContain('DECIMATION_THRESHOLD');
    expect(src).toMatch(/buildDecimationOptions\(/);
    expect(src).toMatch(/if \(pointCount < DECIMATION_THRESHOLD\) return undefined;/);
  });

  it('named-imports the registered pieces from chart.js (not chart.js/auto)', () => {
    expect(src).toContain("await import('chart.js')");
    expect(src).not.toMatch(/import\(['"]chart\.js\/auto['"]\)/);
    expect(src).not.toMatch(/from\s+['"]chart\.js\/auto['"]/);
  });
});
