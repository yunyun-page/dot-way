import { RANGES, STATE_DEFAULTS, type BondKey, type DestKey } from '../config/quantParams';
import { clamp } from '../core/quant/allocationFormulas';

export interface ScenarioState {
  rateMode: 'dotplot' | 'custom';
  custom2027: number;
  custom2028: number;
  bondYieldDelta2YBp: number;
  bondShockBp: number;
  bondSliderManual: boolean;
  investBudgetUsd: number;
  selectedBond: BondKey;
  currentLossPct: number;
  customSellPct: number;
  switchDest: DestKey;
  taxScope: 'taxable' | 'deferred';
  compareAll: boolean;
}

export interface OfficialDotRates {
  y2027: number;
  y2028: number;
}

export const FALLBACK_OFFICIAL_DOT: OfficialDotRates = {
  y2027: STATE_DEFAULTS.custom2027,
  y2028: STATE_DEFAULTS.custom2028,
};

export { STATE_DEFAULTS };
export type { BondKey, DestKey };

const BOND_KEYS: BondKey[] = ['TLT', 'IEF', 'AGG'];

function isBondKey(value: string): value is BondKey {
  return (BOND_KEYS as string[]).includes(value);
}

function parseClamped(raw: string | null, range: { min: number; max: number }): number | null {
  if (raw === null) return null;
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  return clamp(num, range.min, range.max);
}

export type NumericScenarioField =
  | 'custom2027'
  | 'custom2028'
  | 'bondYieldDelta2YBp'
  | 'bondShockBp'
  | 'currentLossPct'
  | 'customSellPct'
  | 'investBudgetUsd';

const FIELD_RANGES: Record<NumericScenarioField, { min: number; max: number }> = {
  custom2027: RANGES.r2027,
  custom2028: RANGES.r2028,
  bondYieldDelta2YBp: RANGES.bondYieldDelta2YBp,
  bondShockBp: RANGES.bondShockBp,
  currentLossPct: RANGES.currentLossPct,
  customSellPct: RANGES.customSellPct,
  investBudgetUsd: RANGES.investBudgetUsd,
};

export function clampScenarioNumber(field: NumericScenarioField, value: number): number {
  const range = FIELD_RANGES[field];
  // Non-finite input (NaN/Infinity from a cleared number field) must fall back
  // to the field default — propagating NaN poisons every derived calculation.
  if (!Number.isFinite(value)) return STATE_DEFAULTS[field];
  return clamp(value, range.min, range.max);
}

export function serializeScenario(
  state: ScenarioState,
  officialDot: OfficialDotRates = FALLBACK_OFFICIAL_DOT,
): string {
  const params = new URLSearchParams();
  const set = (key: string, value: string | number, fallback: string | number) => {
    if (String(value) !== String(fallback)) params.set(key, String(value));
  };
  if (state.rateMode !== STATE_DEFAULTS.rateMode) params.set('mode', state.rateMode);
  // Only custom mode carries rate overrides: emitting cached custom rates from
  // dotplot mode would make parseScenario() flip the page back to custom on reload.
  if (state.rateMode === 'custom') {
    set('r27', state.custom2027, officialDot.y2027);
    set('r28', state.custom2028, officialDot.y2028);
    // Custom-mode links must restore the bond sliders exactly as seen. The
    // synced values depend on the emitted rates, but when they coincide with
    // the defaults the default-skip below would drop them and reload would
    // re-sync (and drop an explicit manual flag) — so always emit them here.
    params.set('dy', String(state.bondYieldDelta2YBp));
    params.set('shock', String(state.bondShockBp));
  } else {
    set('dy', state.bondYieldDelta2YBp, STATE_DEFAULTS.bondYieldDelta2YBp);
    set('shock', state.bondShockBp, STATE_DEFAULTS.bondShockBp);
  }
  if (state.bondSliderManual) params.set('manual', '1');
  set('budget', state.investBudgetUsd, STATE_DEFAULTS.investBudgetUsd);
  set('bond', state.selectedBond, STATE_DEFAULTS.selectedBond);
  set('loss', state.currentLossPct, STATE_DEFAULTS.currentLossPct);
  set('sell', state.customSellPct, STATE_DEFAULTS.customSellPct);
  set('dest', state.switchDest, STATE_DEFAULTS.switchDest);
  if (state.taxScope !== STATE_DEFAULTS.taxScope) params.set('tax', state.taxScope);
  if (state.compareAll) params.set('all', '1');
  return params.toString();
}

export function parseScenario(search: string | URLSearchParams): Partial<ScenarioState> {
  const params = typeof search === 'string'
    ? new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
    : search;
  const out: Partial<ScenarioState> = {};

  const mode = params.get('mode');
  if (mode === 'custom' || mode === 'dotplot') out.rateMode = mode;

  const r27 = parseClamped(params.get('r27'), RANGES.r2027);
  if (r27 !== null) out.custom2027 = r27;
  const r28 = parseClamped(params.get('r28'), RANGES.r2028);
  if (r28 !== null) out.custom2028 = r28;
  const dy = parseClamped(params.get('dy'), RANGES.bondYieldDelta2YBp);
  if (dy !== null) out.bondYieldDelta2YBp = Math.round(dy);
  const shock = parseClamped(params.get('shock'), RANGES.bondShockBp);
  if (shock !== null) out.bondShockBp = Math.round(shock);
  const budget = parseClamped(params.get('budget'), RANGES.investBudgetUsd);
  if (budget !== null) out.investBudgetUsd = Math.round(budget);

  const bond = params.get('bond');
  if (bond) {
    const upper = bond.toUpperCase();
    if (isBondKey(upper)) out.selectedBond = upper;
  }
  const loss = parseClamped(params.get('loss'), RANGES.currentLossPct);
  if (loss !== null) out.currentLossPct = Math.round(loss);
  const sell = parseClamped(params.get('sell'), RANGES.customSellPct);
  if (sell !== null) out.customSellPct = Math.round(sell / 5) * 5;

  const dest = params.get('dest');
  if (dest === 'stock' || dest === 'sgov') out.switchDest = dest;

  const tax = params.get('tax');
  if (tax === 'taxable' || tax === 'deferred') out.taxScope = tax;
  if (params.get('all') === '1') out.compareAll = true;

  if (!out.rateMode && (params.has('r27') || params.has('r28'))) out.rateMode = 'custom';
  if (params.has('dy') || params.has('shock') || params.get('manual') === '1') out.bondSliderManual = true;

  return out;
}
