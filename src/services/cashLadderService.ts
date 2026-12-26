import { clamp } from '../core/quant/allocationFormulas';

/** Snapshot Treasury tenors shown in the cash-yield ladder (percent values). */
export interface CashLadderInput {
  y2: number;
  y10: number;
  y20: number;
  budgetUsd: number;
}

export interface CashLadderRow {
  tenorLabel: '2Y' | '10Y' | '20Y';
  yieldPct: number;
  /** Estimated year-1 income with the entire budget in that tenor. */
  incomeUsd: number;
}

export interface CashLadderViewModel {
  rows: CashLadderRow[];
}

/**
 * Build the cash-yield ladder from the committed snapshot yields only.
 * No interpolation or invented tenors: rows mirror the exact FRED series
 * the snapshot already carries (DGS2/DGS10/DGS20), so every displayed
 * number is traceable to the data pipeline. NaN/Infinity fields (corrupted
 * snapshot values) fall back to 0% / no income instead of propagating NaN —
 * the zod gate stops bad snapshots upstream, this is defense in depth.
 */
function safeYield(value: number): number {
  return Number.isFinite(value) ? clamp(value, 0, 20) : 0;
}

export function buildCashLadderViewModel(input: CashLadderInput): CashLadderViewModel {
  const budget = Number.isFinite(input.budgetUsd) ? clamp(input.budgetUsd, 0, 10_000_000) : 0;
  const tenors: Array<{ label: CashLadderRow['tenorLabel']; yieldPct: number }> = [
    { label: '2Y', yieldPct: safeYield(input.y2) },
    { label: '10Y', yieldPct: safeYield(input.y10) },
    { label: '20Y', yieldPct: safeYield(input.y20) },
  ];
  return {
    rows: tenors.map(({ label, yieldPct }) => ({
      tenorLabel: label,
      yieldPct,
      incomeUsd: Math.round((budget * yieldPct) / 100),
    })),
  };
}
