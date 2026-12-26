import { syncBondSlidersForState } from '../../services/bondDecisionService';
import {
  FALLBACK_OFFICIAL_DOT,
  STATE_DEFAULTS,
  clampScenarioNumber,
  type BondKey,
  type DestKey,
  type NumericScenarioField,
  type OfficialDotRates,
  type ScenarioState,
} from '../../services/urlStateService';
import type { Locale } from '../../i18n/types';

export interface AppState extends ScenarioState {
  locale: Locale;
  theme: 'light' | 'dark';
  dockExpanded: boolean;
  /** Live snapshot fedFunds.mid captured at app mount (single baseline source). */
  currentFedMid: number;
  /** Live snapshot dotPlot 2027/2028 medians captured at mount. */
  official2027: number;
  official2028: number;
}

export function createInitialState(
  locale: Locale,
  currentFedMid: number,
  overrides: Partial<ScenarioState> = {},
  officialDot: OfficialDotRates = FALLBACK_OFFICIAL_DOT,
): AppState {
  return {
    locale,
    currentFedMid,
    official2027: officialDot.y2027,
    official2028: officialDot.y2028,
    theme: 'light',
    dockExpanded: false,
    rateMode: STATE_DEFAULTS.rateMode,
    custom2027: officialDot.y2027,
    custom2028: officialDot.y2028,
    bondYieldDelta2YBp: STATE_DEFAULTS.bondYieldDelta2YBp,
    bondShockBp: STATE_DEFAULTS.bondShockBp,
    bondSliderManual: false,
    investBudgetUsd: STATE_DEFAULTS.investBudgetUsd,
    selectedBond: STATE_DEFAULTS.selectedBond,
    currentLossPct: STATE_DEFAULTS.currentLossPct,
    customSellPct: STATE_DEFAULTS.customSellPct,
    switchDest: STATE_DEFAULTS.switchDest,
    taxScope: STATE_DEFAULTS.taxScope,
    compareAll: STATE_DEFAULTS.compareAll,
    ...overrides,
  };
}

export type StoreAction =
  | { type: 'SET_MODE'; mode: 'dotplot' | 'custom' }
  | { type: 'SET_RATE'; field: 'custom2027' | 'custom2028'; value: number }
  | { type: 'SET_BOND_SLIDER'; field: 'bondYieldDelta2YBp' | 'bondShockBp'; value: number }
  | { type: 'TOGGLE_DOCK' }
  | { type: 'SET_BUDGET'; value: number }
  | { type: 'SET_BOND'; bond: BondKey }
  | { type: 'SET_LOSS'; value: number }
  | { type: 'SET_SELL'; value: number }
  | { type: 'SET_DEST'; dest: DestKey }
  | { type: 'SET_TAX_SCOPE'; scope: 'taxable' | 'deferred' }
  | { type: 'TOGGLE_COMPARE_ALL' }
  | { type: 'APPLY_RECOMMENDED'; recommendedPct: number }
  | { type: 'TOGGLE_THEME' }
  | { type: 'HYDRATE'; partial: Partial<ScenarioState> };

function withSyncedBondSliders(
  state: AppState,
  patch: Partial<AppState>,
): AppState {
  const merged: AppState = { ...state, ...patch };
  if (merged.bondSliderManual) return merged;
  const r2027 = merged.rateMode === 'dotplot' ? merged.official2027 : merged.custom2027;
  const r2028 = merged.rateMode === 'dotplot' ? merged.official2028 : merged.custom2028;
  return { ...merged, ...syncBondSlidersForState(merged.rateMode, r2027, r2028, merged.currentFedMid) };
}

export function transitionState(state: AppState, action: StoreAction): AppState {
  switch (action.type) {
    case 'SET_MODE': {
      if (action.mode === 'custom') {
        return withSyncedBondSliders(state, { rateMode: 'custom', dockExpanded: true });
      }
      return {
        ...state,
        rateMode: 'dotplot',
        bondSliderManual: false,
        dockExpanded: false,
        bondYieldDelta2YBp: STATE_DEFAULTS.bondYieldDelta2YBp,
        bondShockBp: STATE_DEFAULTS.bondShockBp,
      };
    }
    case 'SET_RATE': {
      const clamped = clampScenarioNumber(action.field as NumericScenarioField, action.value);
      return withSyncedBondSliders(state, { [action.field]: clamped } as Partial<AppState>);
    }
    case 'SET_BOND_SLIDER': {
      const clamped = clampScenarioNumber(action.field as NumericScenarioField, action.value);
      return { ...state, [action.field]: clamped, bondSliderManual: true };
    }
    case 'TOGGLE_DOCK':
      return { ...state, dockExpanded: !state.dockExpanded };
    case 'SET_BUDGET':
      return { ...state, investBudgetUsd: clampScenarioNumber('investBudgetUsd', action.value) };
    case 'SET_BOND':
      return { ...state, selectedBond: action.bond };
    case 'SET_LOSS':
      return { ...state, currentLossPct: clampScenarioNumber('currentLossPct', action.value) };
    case 'SET_SELL':
      return { ...state, customSellPct: clampScenarioNumber('customSellPct', action.value) };
    case 'SET_DEST':
      return { ...state, switchDest: action.dest };
    case 'SET_TAX_SCOPE':
      return { ...state, taxScope: action.scope };
    case 'TOGGLE_COMPARE_ALL':
      return { ...state, compareAll: !state.compareAll };
    case 'APPLY_RECOMMENDED':
      return { ...state, customSellPct: clampScenarioNumber('customSellPct', action.recommendedPct) };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'HYDRATE': {
      const merged: AppState = { ...state, ...action.partial };
      const dockExpanded = merged.rateMode === 'custom' ? true : state.dockExpanded;
      return withSyncedBondSliders(merged, { dockExpanded });
    }
    default:
      return state;
  }
}

