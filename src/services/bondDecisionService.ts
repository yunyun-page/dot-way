import { QUANT_PARAMS, type BondKey, type DestKey } from '../config/quantParams';
import {
  simulateSplit,
  getRecommendedSellPct,
  syncBondSlidersFromTop,
  type SplitResult,
} from '../core/quant/splitSimulator';

export const BOND_PRINCIPAL_USD = 10000;

export type BondScenarioKind = 'recommended' | 'custom' | 'full';

export interface BondScenarioView {
  kind: BondScenarioKind;
  sellPct: number;
  result: SplitResult;
}

export interface BondComparisonViewModel {
  bondKey: BondKey;
  destKey: DestKey;
  recommendedPct: number;
  ytm: number;
  ytmPct: number;
  duration: number;
  scenarios: BondScenarioView[];
}

export interface BondDecisionInput {
  bondKey: BondKey;
  destKey: DestKey;
  lossPct: number;
  customSellPct: number;
  bondYieldDelta2YBp: number;
  bondShockBp: number;
  r2027: number;
  r2028: number;
  /** Live snapshot fedFunds.mid (single source for the policy-rate baseline). */
  currentFedMid: number;
  /** Live snapshot dotPlot.y2027 (baseline for equity rate sensitivity). */
  baselineDot2027: number;
  principal?: number;
}

export function buildBondComparison(input: BondDecisionInput): BondComparisonViewModel {
  const principal = input.principal ?? BOND_PRINCIPAL_USD;
  const recommendedPct = getRecommendedSellPct(input.bondKey, input.bondYieldDelta2YBp, input.lossPct);
  const spec = QUANT_PARAMS.bonds[input.bondKey];

  const make = (kind: BondScenarioKind, sellPct: number): BondScenarioView => ({
    kind,
    sellPct,
    result: simulateSplit({
      principal,
      lossPct: input.lossPct,
      sellPct,
      bondKey: input.bondKey,
      destKey: input.destKey,
      bondYieldDelta2YBp: input.bondYieldDelta2YBp,
      bondShockBp: input.bondShockBp,
      r2027: input.r2027,
      r2028: input.r2028,
      currentFedMid: input.currentFedMid,
      baselineDot2027: input.baselineDot2027,
    }),
  });

  return {
    bondKey: input.bondKey,
    destKey: input.destKey,
    recommendedPct,
    ytm: spec.ytm,
    ytmPct: spec.ytm * 100,
    duration: spec.duration,
    scenarios: [make('recommended', recommendedPct), make('custom', input.customSellPct), make('full', 100)],
  };
}

export function syncBondSlidersForState(
  rateMode: 'dotplot' | 'custom',
  r2027: number,
  r2028: number,
  currentFedMid: number,
): { bondYieldDelta2YBp: number; bondShockBp: number } {
  return syncBondSlidersFromTop({ rateMode, r2027, r2028, currentFedMid });
}

export interface BondComparisonRow {
  bondKey: BondKey;
  ytmPct: number;
  duration: number;
  recommendedPct: number;
  /** Recommended-scenario net vs principal after 2 years (percent). */
  net2YPct: number;
  /** Recommended-scenario stress drawdown (percent). */
  netStressPct: number;
}

/**
 * One comparison row per requested bond, each with its own recommended sell
 * percentage under the shared scenario inputs (dest, loss, sliders).
 * Powers the "compare all three" table without touching the single-bond cards.
 */
export function buildBondComparisonRows(
  input: Omit<BondDecisionInput, 'bondKey' | 'principal'> & { bondKeys: readonly BondKey[] },
): BondComparisonRow[] {
  const { bondKeys, ...shared } = input;
  return bondKeys.map((bondKey) => {
    const vm = buildBondComparison({ ...shared, bondKey });
    const recommended = vm.scenarios.find((s) => s.kind === 'recommended');
    return {
      bondKey,
      ytmPct: vm.ytmPct,
      duration: vm.duration,
      recommendedPct: vm.recommendedPct,
      net2YPct: recommended?.result.net2YPct ?? 0,
      netStressPct: recommended?.result.netStressPct ?? 0,
    };
  });
}

export { getRecommendedSellPct };
