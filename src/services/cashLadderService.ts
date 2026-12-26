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
 * number is traceable to the data pipeline.
 */
export function buildCashLadderViewModel(input: CashLadderInput): CashLadderViewModel {
  const budget = clamp(input.budgetUsd, 0, 10_000_000);
  const tenors: Array<{ label: CashLadderRow['tenorLabel']; yieldPct: number }> = [
    { label: '2Y', yieldPct: clamp(input.y2, 0, 20) },
    { label: '10Y', yieldPct: clamp(input.y10, 0, 20) },
    { label: '20Y', yieldPct: clamp(input.y20, 0, 20) },
  ];
  return {
    rows: tenors.map(({ label, yieldPct }) => ({
      tenorLabel: label,
      yieldPct,
      incomeUsd: Math.round((budget * yieldPct) / 100),
    })),
  };
}
