import { describe, expect, it } from 'vitest';
import { buildAllocationViewModel, estimateCashAnnualIncome, largestRemainderAmounts } from '../src/services/allocationService';
import { buildBondComparison, buildBondComparisonRows } from '../src/services/bondDecisionService';
import { buildCashLadderViewModel } from '../src/services/cashLadderService';
import { clampScenarioNumber, parseScenario, serializeScenario, type ScenarioState } from '../src/services/urlStateService';
import { buildCopyReport } from '../src/services/exportService';
import latest from '../src/config/macroSnapshots/latest.json';

// Live snapshot baseline for scenario tests. The default allocation assertion
// is a fixed calibration case, independent of scheduled snapshot updates.
const SNAPSHOT_MID = latest.fedFunds.mid;
const CALIBRATION_MID = 3.875;

const defaultState: ScenarioState = {
  rateMode: 'dotplot',
  custom2027: 4.6,
  custom2028: 4.1,
  bondYieldDelta2YBp: -35,
  bondShockBp: 50,
  bondSliderManual: false,
  investBudgetUsd: 10000,
  selectedBond: 'TLT',
  currentLossPct: 15,
  customSellPct: 30,
  switchDest: 'stock',
  taxScope: 'taxable',
  compareAll: false,
};

describe('allocation service view model', () => {
  it('defaults (calibration mid 3.875) give cash38 equities34 hedges28 and verdict replace_6040_high', () => {
    const vm = buildAllocationViewModel(4.625, 4.125, 10000, CALIBRATION_MID);
    expect(vm.summary).toEqual({ cash: 38, equities: 34, hedgesBonds: 28 });
    expect(vm.verdictKey).toBe('replace_6040_high');
    expect(vm.amounts.shortCash).toBe(3800);
    expect(vm.vs6040.longBonds).toBe(-40);
  });
  it('deep cuts flip verdict to rebuild_bonds', () => {
    const vm = buildAllocationViewModel(1.125, 0.625, 10000, SNAPSHOT_MID);
    expect(vm.verdictKey).toBe('rebuild_bonds');
  });
});

describe('largest-remainder amount rounding', () => {
  const weights = {
    shortCash: 38,
    valueEquity: 27,
    inflationHedge: 22,
    growthEquity: 7,
    floatingBond: 6,
    longBonds: 0,
  } as const;

  it('odd budget 999 distributes leftover dollars to largest remainders and sums exactly', () => {
    const amounts = largestRemainderAmounts(999, weights);
    expect(amounts).toEqual({
      shortCash: 379,
      valueEquity: 270,
      inflationHedge: 220,
      growthEquity: 70,
      floatingBond: 60,
      longBonds: 0,
    });
    expect(Object.values(amounts).reduce((s, v) => s + v, 0)).toBe(999);
  });

  it('amounts sum exactly to the budget across awkward budgets', () => {
    for (const budget of [0, 1, 2, 999, 3333, 10001, 123456]) {
      const amounts = largestRemainderAmounts(budget, weights);
      const sum = Object.values(amounts).reduce((s, v) => s + v, 0);
      expect(sum).toBe(budget);
      for (const [key, w] of Object.entries(weights)) {
        const exact = (budget * w) / 100;
        expect(Math.abs(amounts[key as keyof typeof amounts] - exact)).toBeLessThan(1);
      }
    }
  });

  it('view-model amounts never drift from the requested budget', () => {
    for (const budget of [999, 3333, 77777]) {
      const vm = buildAllocationViewModel(4.625, 4.125, budget, SNAPSHOT_MID);
      expect(Object.values(vm.amounts).reduce((s, v) => s + v, 0)).toBe(budget);
    }
  });
});

describe('bond decision service', () => {
  it('builds recommended/custom/full scenarios with shared schema', () => {
    const vm = buildBondComparison({
      bondKey: 'TLT',
      destKey: 'stock',
      lossPct: 15,
      customSellPct: 30,
      bondYieldDelta2YBp: -35,
      bondShockBp: 50,
      r2027: 4.625,
      r2028: 4.125,
      currentFedMid: SNAPSHOT_MID,
      baselineDot2027: 4.625,
    });
    expect(vm.scenarios.map((s) => s.kind)).toEqual(['recommended', 'custom', 'full']);
    expect(vm.recommendedPct).toBe(0);
    expect(vm.scenarios[2].sellPct).toBe(100);
    expect(vm.scenarios[2].result.lockedLoss).toBe(1500);
  });
});

describe('TC-15 url scenario round-trip and clamping', () => {
  it('serializes non-defaults and parses them back', () => {
    const state: ScenarioState = { ...defaultState, rateMode: 'custom', custom2027: 5.125, selectedBond: 'IEF', currentLossPct: 20, customSellPct: 35 };
    const qs = serializeScenario(state);
    expect(qs).toContain('r27=5.125');
    expect(qs).toContain('bond=IEF');
    const parsed = parseScenario(`?${qs}`);
    expect(parsed.rateMode).toBe('custom');
    expect(parsed.custom2027).toBe(5.125);
    expect(parsed.selectedBond).toBe('IEF');
    expect(parsed.currentLossPct).toBe(20);
    expect(parsed.customSellPct).toBe(35);
  });

  it('clamps out-of-range values and rejects junk', () => {
    const parsed = parseScenario('?r27=99&r28=-5&loss=500&sell=37&bond=XXX&dest=moon');
    expect(parsed.custom2027).toBe(7.625);
    expect(parsed.custom2028).toBe(0.625);
    expect(parsed.currentLossPct).toBe(80);
    expect(parsed.customSellPct).toBe(35);
    expect(parsed.selectedBond).toBeUndefined();
    expect(parsed.switchDest).toBeUndefined();
  });

  it('default state serializes to empty string', () => {
    expect(serializeScenario(defaultState)).toBe('');
  });

  it('only custom mode emits rate overrides; dotplot ignores cached custom rates', () => {
    const official = { y2027: latest.dotPlot.y2027, y2028: latest.dotPlot.y2028 };
    expect(serializeScenario({ ...defaultState, rateMode: 'dotplot', custom2027: 5.625 }, official)).toBe('');
    // Custom mode always emits the bond sliders so a shared link restores the
    // exact sliders seen by the sender (they would otherwise be re-synced and
    // a coincidental default value would be dropped).
    const atOfficial = serializeScenario({ ...defaultState, rateMode: 'custom', custom2027: official.y2027, custom2028: official.y2028 }, official);
    expect(atOfficial).toContain('mode=custom');
    expect(atOfficial).toContain('dy=-35');
    expect(atOfficial).toContain('shock=50');
    const custom = serializeScenario({ ...defaultState, rateMode: 'custom', custom2027: 5.125 }, official);
    expect(custom).toContain('r27=5.125');
    expect(custom).not.toContain('r28=');
    expect(parseScenario(`?${custom}`).rateMode).toBe('custom');
    expect(parseScenario(`?${custom}`).custom2027).toBe(5.125);
  });

  it('round-trips manual bond-slider flag, tax scope, and compare-all (Track A5/B1/B2)', () => {
    const manual = { ...defaultState, bondSliderManual: true, taxScope: 'deferred', compareAll: true } as const;
    const qs = serializeScenario(manual);
    expect(qs).toContain('manual=1');
    expect(qs).toContain('tax=deferred');
    expect(qs).toContain('all=1');
    const parsed = parseScenario(`?${qs}`);
    expect(parsed.bondSliderManual).toBe(true);
    expect(parsed.taxScope).toBe('deferred');
    expect(parsed.compareAll).toBe(true);

    // Defaults emit nothing; junk values are rejected.
    expect(serializeScenario(defaultState)).toBe('');
    const junk = parseScenario('?tax=offshore&all=yes&manual=0');
    expect(junk.taxScope).toBeUndefined();
    expect(junk.compareAll).toBeUndefined();
    expect(junk.bondSliderManual).toBeUndefined();

    // A manual flag alone (dy/shock back at defaults) still round-trips.
    const manualOnly = parseScenario('?manual=1');
    expect(manualOnly.bondSliderManual).toBe(true);
  });

  it('clampScenarioNumber falls back to field default for non-finite input (no NaN poisoning)', () => {
    expect(clampScenarioNumber('custom2027', Number.NaN)).toBe(4.6);
    expect(clampScenarioNumber('investBudgetUsd', Number.POSITIVE_INFINITY)).toBe(10000);
    expect(clampScenarioNumber('customSellPct', 37)).toBe(37);
    expect(clampScenarioNumber('currentLossPct', 999)).toBe(80);
  });
});

describe('cash alternative and basis disclosure (Track A1/A4)', () => {
  it('estimateCashAnnualIncome scales budget × cash weight × yield and clamps inputs', () => {
    expect(estimateCashAnnualIncome(10000, 34, 3.9)).toBe(133);
    expect(estimateCashAnnualIncome(0, 34, 3.9)).toBe(0);
    expect(estimateCashAnnualIncome(10000, 0, 3.9)).toBe(0);
    expect(estimateCashAnnualIncome(10000, 34, 0)).toBe(0);
    // Clamped: negative budget/yield yield 0, oversized yield caps at 20%.
    expect(estimateCashAnnualIncome(-5, 34, 3.9)).toBe(0);
    expect(estimateCashAnnualIncome(10000, 120, 3.9)).toBe(390);
    expect(estimateCashAnnualIncome(10000, 34, 99)).toBe(680);
    // NaN/Infinity corrupted-snapshot fields fall back to 0 income (no NaN
    // propagation, no inflated display): any non-finite input zeroes the result.
    expect(estimateCashAnnualIncome(Number.NaN, 34, 3.9)).toBe(0);
    expect(estimateCashAnnualIncome(10000, Number.NaN, 3.9)).toBe(0);
    expect(estimateCashAnnualIncome(10000, 34, Number.NaN)).toBe(0);
    expect(estimateCashAnnualIncome(Number.POSITIVE_INFINITY, 34, 3.9)).toBe(0);
    expect(estimateCashAnnualIncome(10000, 34, Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('buildAllocationViewModel exposes rounded basis inputs for the disclosure', () => {
    const vm = buildAllocationViewModel(4.625, 4.125, 10000, CALIBRATION_MID);
    expect(vm.basis).toEqual({ diff27: 0.75, diff28: -0.5 });
    // 56 + 0.75×52 + (−0.5)×8 = 91 at the calibration mid.
    expect(vm.hikePressure).toBe(91);
    // Official dot r2027=4.6 vs snapshot mid 4.125 → 56 + 0.475×52 − 4 = 77.
    const live = buildAllocationViewModel(latest.dotPlot.y2027, latest.dotPlot.y2028, 10000, SNAPSHOT_MID);
    expect(live.hikePressure).toBe(77);
    // No floating-point drift in the rounded inputs.
    expect(String(vm.basis.diff27)).not.toContain('000000');
  });
});

describe('cash-yield ladder (Track B3)', () => {
  it('mirrors snapshot tenors without interpolation and scales income to the budget', () => {
    const vm = buildCashLadderViewModel({ y2: 3.88, y10: 4.2, y20: 4.98, budgetUsd: 10000 });
    expect(vm.rows.map((r) => r.tenorLabel)).toEqual(['2Y', '10Y', '20Y']);
    expect(vm.rows.map((r) => r.yieldPct)).toEqual([3.88, 4.2, 4.98]);
    expect(vm.rows.map((r) => r.incomeUsd)).toEqual([388, 420, 498]);
  });

  it('guards negative budgets and out-of-range yields', () => {
    const vm = buildCashLadderViewModel({ y2: -1, y10: 400, y20: 4.5, budgetUsd: -100 });
    expect(vm.rows.every((r) => r.yieldPct >= 0 && r.yieldPct <= 20)).toBe(true);
    expect(vm.rows.every((r) => r.incomeUsd === 0)).toBe(true);
  });

  it('falls back to 0%/0 income for NaN or Infinity snapshot fields (no NaN propagation)', () => {
    const vm = buildCashLadderViewModel({
      y2: Number.NaN,
      y10: Number.POSITIVE_INFINITY,
      y20: 4.98,
      budgetUsd: 10000,
    });
    // Non-finite yields degrade to 0% rather than an inflated cap — the row
    // stays finite and the income stays 0 for that tenor.
    expect(vm.rows.map((r) => r.yieldPct)).toEqual([0, 0, 4.98]);
    expect(vm.rows.map((r) => r.incomeUsd)).toEqual([0, 0, 498]);
    const nanBudget = buildCashLadderViewModel({ y2: 4.85, y10: 5.02, y20: 5.44, budgetUsd: Number.NaN });
    expect(nanBudget.rows.every((r) => r.incomeUsd === 0)).toBe(true);
  });
});

describe('per-bond comparison rows (Track B2)', () => {
  const shared = {
    destKey: 'stock',
    lossPct: 15,
    customSellPct: 30,
    bondYieldDelta2YBp: -35,
    bondShockBp: 50,
    r2027: 4.625,
    r2028: 4.125,
    currentFedMid: SNAPSHOT_MID,
    baselineDot2027: 4.625,
  } as const;

  it('returns one row per bond with per-bond recommended sell and recommended-scenario results', () => {
    const rows = buildBondComparisonRows({ ...shared, bondKeys: ['TLT', 'IEF', 'AGG'] });
    expect(rows.map((r) => r.bondKey)).toEqual(['TLT', 'IEF', 'AGG']);
    for (const row of rows) {
      const single = buildBondComparison({ ...shared, bondKey: row.bondKey });
      expect(row.recommendedPct).toBe(single.recommendedPct);
      const recommended = single.scenarios.find((s) => s.kind === 'recommended');
      expect(row.net2YPct).toBe(recommended?.result.net2YPct);
      expect(row.netStressPct).toBe(recommended?.result.netStressPct);
      expect(row.ytmPct).toBeCloseTo(single.ytmPct, 10);
      expect(row.duration).toBe(single.duration);
    }
  });

  it('keeps TLT recommended at 0 for the baseline scenario (cuts priced in)', () => {
    const rows = buildBondComparisonRows({ ...shared, bondKeys: ['TLT'] });
    expect(rows[0].recommendedPct).toBe(0);
  });
});

describe('export service', () => {
  it('formats a clipboard report without hard-coded currency logic', () => {
    const text = buildCopyReport({
      title: 'DotWay USD Plan',
      buyPlanHeading: 'Buy',
      bondPlanHeading: 'Bond',
      scenarioLine: 'Scenario: 2027 4.625% · 2028 4.125%',
      allocationRows: [{ name: 'Cash', weightPct: 34, amountUsd: 3400 }],
      bondRows: [{ label: 'Recommended', sellPct: 0, value2YUsd: 9918, netPct: -0.8 }],
      formatUsd: (v) => `$${v}`,
    });
    expect(text).toContain('Cash: 34% · $3400');
    expect(text).toContain('Recommended (0%): $9918 (-0.8%)');
  });
});
